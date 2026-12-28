/**
 * The complete journey of the BRD: a student applies, the recruiter accepts,
 * the school validates the internship, and everyone is notified on the way.
 */
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { useTestDatabase, as } from '../helpers/testDb.js'

describe('Internship journey (integration)', () => {
  const seeded = useTestDatabase()
  const by = name => as(app, seeded().users[name])
  const messages = async name => (await by(name).get('/api/notifications')).body.map(n => n.message)
  const file = applicationId => ({
    applicationId, startDate: '2027-04-05', endDate: '2027-08-20', supervisorName: 'Marc Leroy', supervisorEmail: 'marc@cloudworks.example.com', missions: 'CI/CD pipelines'
  })

  it('goes from the application to the approval by the school', async () => {
    const { offers: { devOps } } = seeded()

    // SCRUM-24 and SCRUM-28
    const applied = await by('ines').post('/api/applications').send({ offerId: devOps.id, message: 'Motivated.' })
    expect(applied.status).toBe(201)
    expect(await messages('marc')).toEqual(['Inès Petit applied to "DevOps Engineer Intern"'])
    expect(await messages('claire')).toEqual([])

    // Too early for the school
    expect((await by('ines').post('/api/internships').send(file(applied.body.id))).status).toBe(409)

    // SCRUM-26 and SCRUM-29
    for (const status of ['interview', 'accepted', 'accepted']) {
      expect((await by('marc').put(`/api/applications/${applied.body.id}`).send({ status })).body.status).toBe(status)
    }
    expect(await messages('ines')).toEqual([
      'Your application to "DevOps Engineer Intern" (CloudWorks) is now accepted',
      'Your application to "DevOps Engineer Intern" (CloudWorks) is now selected for an interview'
    ])

    // SCRUM-17
    expect((await by('lea').post('/api/internships').send(file(applied.body.id))).status).toBe(403)
    const sent = await by('ines').post('/api/internships').send(file(applied.body.id))
    expect(sent.status).toBe(201)
    expect(sent.body).toMatchObject({ status: 'submitted', studentName: 'Inès Petit', companyName: 'CloudWorks', durationWeeks: 20 })
    expect((await by('ines').post('/api/internships').send(file(applied.body.id))).status).toBe(409)
    expect((await by('marc').put(`/api/applications/${applied.body.id}`).send({ status: 'rejected' })).status).toBe(409)
    expect(await messages('staff')).toHaveLength(1)

    // SCRUM-36 and SCRUM-37: rejected, corrected, approved
    const decide = (who, body) => by(who).put(`/api/internships/${sent.body.id}/decision`).send(body)
    expect((await decide('ines', { status: 'approved' })).status).toBe(403)
    expect((await decide('staff', { status: 'rejected' })).status).toBe(400)
    expect((await decide('staff', { status: 'rejected', comment: 'Describe the missions.' })).body.status).toBe('rejected')
    expect((await decide('staff', { status: 'approved' })).status).toBe(409)
    const resend = changes => by('ines').put(`/api/internships/${sent.body.id}`).send(changes)
    expect((await resend({ startDate: '2028-01-01' })).status).toBe(400)
    expect((await resend({ missions: 'Automate the deployments of 3 services.' })).body).toMatchObject({ status: 'submitted', comment: null })
    expect((await resend({ missions: 'Again' })).status).toBe(409)
    expect((await decide('staff', { status: 'approved' })).body.status).toBe('approved')

    // SCRUM-38 and SCRUM-30
    expect((await by('ines').get('/api/internships')).body.map(i => i.status)).toEqual(['approved'])
    expect((await by('hugo').get('/api/internships')).body).toEqual([])
    expect((await by('marc').get('/api/internships')).status).toBe(403)
    const rows = (await by('staff').get('/api/monitoring/students?status=placed')).body
    expect(rows.map(r => [r.studentName, r.validation])).toEqual([['Léa Martin', null], ['Inès Petit', 'approved']])
    expect((await by('staff').get('/api/internships?status=submitted')).body).toEqual([])
  })

  it('marks notifications as read, only for the current user', async () => {
    const [, hugoApp] = seeded().applications
    await by('marc').put(`/api/applications/${hugoApp.id}`).send({ status: 'under_review' })
    await by('marc').put('/api/notifications/read')
    expect((await by('hugo').get('/api/notifications')).body[0].isRead).toBe(false)
    expect((await by('hugo').put('/api/notifications/read')).status).toBe(204)
    expect((await by('hugo').get('/api/notifications')).body[0].isRead).toBe(true)
  })
})
