/**
 * Integration tests for access rights: each role, on its own records and on others'.
 */
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { Cv, User } from '../../src/models/index.js'
import { useTestDatabase, as } from '../helpers/testDb.js'

const PDF = Buffer.from('%PDF-1.4\n% demo file\n%%EOF')

describe('Access rights (integration)', () => {
  const seeded = useTestDatabase()
  const by = name => as(app, seeded().users[name])

  it('a student only sees and edits their own profile', async () => {
    const { lea, hugo } = seeded().students
    expect((await by('hugo').get(`/api/students/${hugo.id}`)).status).toBe(200)
    expect((await by('hugo').get(`/api/students/${lea.id}`)).status).toBe(403)
    expect((await by('hugo').get('/api/students')).status).toBe(403)
    expect((await by('hugo').put(`/api/students/${lea.id}`).send({ program: 'X' })).status).toBe(403)
    expect((await by('hugo').put(`/api/students/${hugo.id}`).send({ firstName: 'Hugues' })).status).toBe(200)
    expect((await User.findById(seeded().users.hugo.id)).firstName).toBe('Hugues')
    expect((await by('hugo').put(`/api/students/${hugo.id}`).send({ email: 'admin@iap.example.com' })).status).toBe(409)
  })

  it('a recruiter only sees the students who applied to their company', async () => {
    const { lea, hugo } = seeded().students
    expect((await by('claire').get(`/api/students/${lea.id}`)).status).toBe(200)
    expect((await by('claire').get(`/api/students/${hugo.id}`)).status).toBe(403)
  })

  it('CV: only a PDF, replaced by the next upload, with the same access rule (SCRUM-18)', async () => {
    const { lea } = seeded().students
    const upload = (body, name = 'my cv.pdf') => by('lea').put(`/api/students/${lea.id}/cv?fileName=${name}`).set('Content-Type', 'application/pdf').send(body)
    expect((await by('lea').get(`/api/students/${lea.id}/cv`)).status).toBe(404)
    expect((await upload(Buffer.from('<html>'))).status).toBe(400)
    expect((await upload(Buffer.alloc(3 * 1024 * 1024))).status).toBe(413)
    expect((await upload(PDF)).body.cvFileName).toBe('my cv.pdf')
    await upload(PDF, 'v2.pdf')
    expect(await Cv.countDocuments()).toBe(1)

    const seen = await by('claire').get(`/api/students/${lea.id}/cv`).buffer()
    expect(seen.status).toBe(200)
    expect(seen.headers['content-type']).toBe('application/pdf')
    expect(seen.headers['content-disposition']).toContain('v2.pdf')
    expect(Buffer.from(seen.body).equals(PDF)).toBe(true)
    expect((await by('marc').get(`/api/students/${lea.id}/cv`)).status).toBe(403)
    expect((await by('hugo').put(`/api/students/${lea.id}/cv`).set('Content-Type', 'application/pdf').send(PDF)).status).toBe(403)
  })

  it('a recruiter manages one company and only its offers', async () => {
    const { companies, offers } = seeded()
    expect((await by('claire').put(`/api/companies/${companies.dataNova.id}`).send({ city: 'Lille' })).status).toBe(200)
    expect((await by('claire').put(`/api/companies/${companies.cloudWorks.id}`).send({ city: 'Lille' })).status).toBe(403)
    expect((await by('claire').post('/api/companies').send({ name: 'B', sector: 'S', city: 'C', contactEmail: 'b@c.fr' })).status).toBe(409)
    expect((await by('claire').put(`/api/offers/${offers.devOps.id}`).send({ status: 'closed' })).status).toBe(403)
    expect((await by('claire').put(`/api/offers/${offers.dataAnalyst.id}`).send({ companyId: companies.cloudWorks.id })).status).toBe(403)
    const offer = { title: 'T', field: 'F', location: 'L', durationWeeks: 10 }
    expect((await by('claire').post('/api/offers').send({ ...offer, companyId: companies.cloudWorks.id })).status).toBe(403)
    expect((await by('claire').post('/api/offers').send({ ...offer, companyId: companies.dataNova.id })).status).toBe(201)
    expect((await by('lea').post('/api/offers').send({ ...offer, companyId: companies.dataNova.id })).status).toBe(403)
  })

  it('a new recruiter creates their company and is linked to it (SCRUM-32)', async () => {
    const recruiter = await User.create({ firstName: 'N', lastName: 'R', email: 'n@r.fr', role: 'recruiter', passwordHash: 'x' })
    expect((await as(app, recruiter).get('/api/applications')).body).toEqual([])
    const res = await as(app, recruiter).post('/api/companies').send({ name: 'New', sector: 'S', city: 'C', contactEmail: 'b@c.fr' })
    expect(res.status).toBe(201)
    expect(String((await User.findById(recruiter.id)).companyId)).toBe(res.body.id)
  })

  it('students see how well they match each offer', async () => {
    const mine = await by('lea').get('/api/offers?status=open')
    expect(mine.body.map(o => [o.title, o.matchScore])).toEqual([['Data Analyst Intern', 100], ['DevOps Engineer Intern', 0]])
    expect((await by('claire').get('/api/offers')).body[0]).not.toHaveProperty('matchScore')
  })

  it('applications are limited to the student and the company concerned', async () => {
    const { students, applications: [leaApp, hugoApp] } = seeded()
    // The filters of the URL cannot widen what a user sees.
    expect((await by('hugo').get(`/api/applications?studentId=${students.lea.id}`)).body.map(a => a.id)).toEqual([hugoApp.id])
    expect((await by('claire').get('/api/applications')).body.map(a => a.id)).toEqual([leaApp.id])
    expect((await by('hugo').get(`/api/applications/${leaApp.id}`)).status).toBe(403)
    expect((await by('claire').get(`/api/applications/${hugoApp.id}`)).status).toBe(403)
    expect((await by('hugo').put(`/api/applications/${hugoApp.id}`).send({ status: 'accepted' })).status).toBe(403)
    expect((await by('marc').put(`/api/applications/${hugoApp.id}`).send({ message: 'edited' })).status).toBe(403)
    expect((await by('claire').put(`/api/applications/${hugoApp.id}`).send({ status: 'accepted' })).status).toBe(403)
    expect((await by('lea').post('/api/applications').send({ studentId: students.hugo.id, offerId: seeded().offers.devOps.id })).status).toBe(403)
  })

  it('a student withdraws an application until the company decides', async () => {
    const [leaApp, hugoApp] = seeded().applications
    expect((await by('lea').delete(`/api/applications/${leaApp.id}`)).status).toBe(409)
    expect((await by('lea').delete(`/api/applications/${hugoApp.id}`)).status).toBe(403)
    expect((await by('hugo').delete(`/api/applications/${hugoApp.id}`)).status).toBe(204)
  })

  it('deleting a student removes their account and their CV (GDPR)', async () => {
    const { ines } = seeded().students
    await by('ines').put(`/api/students/${ines.id}/cv`).set('Content-Type', 'application/pdf').send(PDF)
    expect((await by('admin').delete(`/api/students/${ines.id}`)).status).toBe(204)
    expect(await Cv.countDocuments()).toBe(0)
    expect(await User.exists({ email: ines.email })).toBeNull()
  })
})
