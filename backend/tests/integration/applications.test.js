/**
 * Integration tests for /api/applications (SCRUM-42).
 */
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { Application } from '../../src/models/index.js'
import { useTestDatabase, UNKNOWN_ID, as } from '../helpers/testDb.js'

describe('Applications API (integration)', () => {
  const seeded = useTestDatabase()
  // These tests check the CRUD rules as an administrator; access rights are in access.test.js.
  const request = app => as(app, seeded().users.admin)

  it('GET returns applications with student, offer and company names', async () => {
    const { lea } = seeded().students
    const res = await request(app).get('/api/applications')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(res.body[0]).toMatchObject({
      status: 'accepted',
      studentId: lea.id,
      studentName: 'Léa Martin',
      offerTitle: 'Data Analyst Intern',
      companyId: seeded().companies.dataNova.id,
      companyName: 'DataNova'
    })
  })

  it('GET filters for the student view (SCRUM-27) and the recruiter view (SCRUM-25)', async () => {
    const { students, offers, companies, applications: [leaApp, hugoApp] } = seeded()
    const ids = async url => (await request(app).get(url)).body.map(a => a.id)
    expect(await ids(`/api/applications?studentId=${students.hugo.id}`)).toEqual([hugoApp.id])
    expect(await ids(`/api/applications?companyId=${companies.dataNova.id}`)).toEqual([leaApp.id])
    expect(await ids(`/api/applications?companyId=${companies.dataNova.id}&offerId=${offers.devOps.id}`)).toEqual([])
    expect(await ids(`/api/applications?offerId=${offers.devOps.id}&status=pending`)).toEqual([hugoApp.id])
    expect((await request(app).get('/api/applications?studentId=abc')).status).toBe(400)
  })

  it('GET /:id returns one application or 404', async () => {
    const [, hugoApp] = seeded().applications
    expect((await request(app).get(`/api/applications/${hugoApp.id}`)).body.studentName).toBe('Hugo Bernard')
    expect((await request(app).get(`/api/applications/${UNKNOWN_ID}`)).status).toBe(404)
  })

  it('POST applies to an open offer with status "pending" (SCRUM-24)', async () => {
    const { students: { ines }, offers: { devOps } } = seeded()
    const res = await request(app).post('/api/applications').send({ studentId: ines.id, offerId: devOps.id, message: 'Motivated by DevOps.' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({
      studentId: ines.id, offerId: devOps.id, status: 'pending', message: 'Motivated by DevOps.', studentName: 'Inès Petit', decidedAt: null
    })
    expect(Number.isNaN(Date.parse(res.body.appliedAt))).toBe(false)
  })

  it('POST returns 400, 404 and 409 when appropriate', async () => {
    const { students: { ines, hugo }, offers: { devOps, machineLearning } } = seeded()
    const post = body => request(app).post('/api/applications').send(body)
    expect((await post({ studentId: ines.id })).status).toBe(400)
    expect((await post({ studentId: UNKNOWN_ID, offerId: devOps.id })).body.message).toBe('Student not found')
    expect((await post({ studentId: ines.id, offerId: UNKNOWN_ID })).body.message).toBe('Offer not found')
    const closed = await post({ studentId: ines.id, offerId: machineLearning.id })
    expect(closed.status).toBe(409)
    expect(closed.body.message).toBe('This offer is closed')
    const twice = await post({ studentId: hugo.id, offerId: devOps.id })
    expect(twice.status).toBe(409)
    expect(twice.body.message).toBe('The student has already applied to this offer')
    expect(await Application.countDocuments()).toBe(2)
  })

  it('PUT lets the recruiter decide, and the middleware records decidedAt (SCRUM-26)', async () => {
    const [, hugoApp] = seeded().applications
    const res = await request(app).put(`/api/applications/${hugoApp.id}`).send({ status: 'rejected' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ id: hugoApp.id, status: 'rejected', studentName: 'Hugo Bernard' })
    expect(res.body.decidedAt).not.toBeNull()
    const back = await request(app).put(`/api/applications/${hugoApp.id}`).send({ status: 'pending' })
    expect(back.body.decidedAt).toBeNull()
  })

  it('PUT returns 404 or 400, and refuses fields that cannot change', async () => {
    const [, hugoApp] = seeded().applications
    expect((await request(app).put(`/api/applications/${UNKNOWN_ID}`).send({ status: 'accepted' })).status).toBe(404)
    expect((await request(app).put(`/api/applications/${hugoApp.id}`).send({ status: 'hired' })).status).toBe(400)
    expect((await request(app).put(`/api/applications/${hugoApp.id}`).send({ studentId: UNKNOWN_ID })).status).toBe(400)
  })

  it('DELETE withdraws an application, after which the student and offer can be deleted', async () => {
    const { students: { hugo }, offers: { devOps }, applications: [, hugoApp] } = seeded()
    expect((await request(app).delete(`/api/students/${hugo.id}`)).status).toBe(409)
    expect((await request(app).delete(`/api/applications/${hugoApp.id}`)).status).toBe(204)
    expect((await request(app).delete(`/api/applications/${hugoApp.id}`)).status).toBe(404)
    expect((await request(app).delete(`/api/students/${hugo.id}`)).status).toBe(204)
    expect((await request(app).delete(`/api/offers/${devOps.id}`)).status).toBe(204)
  })
})
