/**
 * Integration tests for /api/monitoring/students (SCRUM-43) and /api/metrics.
 */
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { useTestDatabase, as } from '../helpers/testDb.js'

describe('Monitoring API (integration)', () => {
  const seeded = useTestDatabase()
  // These tests check the CRUD rules as an administrator; access rights are in access.test.js.
  const request = app => as(app, seeded().users.admin)

  it('lists every student with their internship status (SCRUM-30)', async () => {
    const res = await request(app).get('/api/monitoring/students')
    expect(res.status).toBe(200)
    expect(res.body.map(s => [s.studentName, s.internshipStatus])).toEqual([
      ['Léa Martin', 'placed'], ['Hugo Bernard', 'applying'], ['Inès Petit', 'searching']
    ])
    expect(res.body[0].internship).toEqual({ offerTitle: 'Data Analyst Intern', companyName: 'DataNova' })
    expect(res.body[2]).toMatchObject({ applications: 0, internship: null })
  })

  it('lists students without an internship (SCRUM-31) and filters by program', async () => {
    const { ines, hugo } = seeded().students
    expect((await request(app).get('/api/monitoring/students?status=searching')).body.map(s => s.studentId)).toEqual([ines.id])
    expect((await request(app).get('/api/monitoring/students?program=a4 occ')).body.map(s => s.studentId)).toEqual([hugo.id])
  })

  it('updates as soon as an application is accepted', async () => {
    const { students: { lea, hugo }, applications: [, hugoApp] } = seeded()
    await request(app).put(`/api/applications/${hugoApp.id}`).send({ status: 'accepted' })
    const res = await request(app).get('/api/monitoring/students?status=placed')
    expect(res.body.map(s => s.studentId)).toEqual([lea.id, hugo.id])
  })

  it('returns 400 for an unknown status', async () => {
    const res = await request(app).get('/api/monitoring/students?status=hired')
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('status must be one of: placed, applying, searching')
  })

  it('GET /api/metrics counts the documents stored in MongoDB', async () => {
    const res = await request(app).get('/api/metrics')
    expect(res.status).toBe(200)
    expect(['warming-up', 'healthy', 'steady']).toContain(res.body.status)
    expect(res.body.platform).toEqual({
      students: 3,
      studentsWithoutInternship: 1,
      companies: 2,
      offers: { open: 2, closed: 1 },
      applications: { pending: 1, under_review: 0, interview: 0, accepted: 1, rejected: 0 }
    })
  })

  it('GET /health reports the database connection', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'OK', database: 'connected' })
  })
})
