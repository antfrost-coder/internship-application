/**
 * Integration tests for accounts and roles (SCRUM-13, SCRUM-14, SCRUM-15).
 */
import request from 'supertest'
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { Student, User } from '../../src/models/index.js'
import { DEMO_PASSWORD } from '../../src/db/seedData.js'
import { useTestDatabase, as } from '../helpers/testDb.js'

describe('Accounts (integration)', () => {
  const seeded = useTestDatabase()
  const nora = { email: 'Nora@Example.com', password: 'a long password', firstName: 'Nora', lastName: 'Lambert', role: 'student', program: 'A4 DIA' }
  const register = body => request(app).post('/api/auth/register').send(body)
  const login = body => request(app).post('/api/auth/login').send(body)

  it('registers a student with their profile, then logs in (SCRUM-13, SCRUM-14)', async () => {
    const res = await register(nora)
    expect(res.status).toBe(201)
    expect(res.body.user).toMatchObject({ email: 'nora@example.com', role: 'student' })
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|a long password/)
    expect((await Student.findById(res.body.user.studentId)).program).toBe('A4 DIA')
    const session = await login({ email: 'NORA@example.com', password: nora.password })
    expect(session.status).toBe(200)
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${session.body.token}`)
    expect(me.body.firstName).toBe('Nora')
  })

  it('registers a recruiter without a company', async () => {
    const res = await register({ ...nora, role: 'recruiter', program: undefined })
    expect(res.status).toBe(201)
    expect(res.body.user).toMatchObject({ studentId: null, companyId: null })
  })

  it('refuses bad sign-ups', async () => {
    expect((await register({ ...nora, role: 'admin' })).status).toBe(400)
    expect((await register({ ...nora, password: 'short' })).status).toBe(400)
    expect((await register({ ...nora, program: undefined })).status).toBe(400)
    expect((await register({ ...nora, email: 'lea.martin@edu.devinci.fr' })).status).toBe(409)
    // A profile created by an administrator cannot be taken over by signing up with its email.
    await Student.create({ firstName: 'Old', lastName: 'Profile', email: 'nora@example.com', program: 'X' })
    expect((await register(nora)).status).toBe(409)
    expect(await User.exists({ email: 'nora@example.com' })).toBeNull()
  })

  it('answers the same for an unknown email and a wrong password', async () => {
    const wrong = await login({ email: 'lea.martin@edu.devinci.fr', password: 'not this one' })
    const unknown = await login({ email: 'nobody@example.com', password: DEMO_PASSWORD })
    expect([wrong.status, unknown.status]).toEqual([401, 401])
    expect(wrong.body).toEqual(unknown.body)
  })

  it('requires a valid token on every business route', async () => {
    for (const path of ['students', 'companies', 'offers', 'applications', 'internships', 'notifications', 'monitoring/students', 'metrics', 'users', 'auth/me']) {
      expect((await request(app).get(`/api/${path}`)).status, path).toBe(401)
    }
    expect((await request(app).get('/api/offers').set('Authorization', 'Bearer nope')).status).toBe(401)
  })

  it('refuses the token of a deleted account', async () => {
    const { lea } = seeded().users
    const client = as(app, lea)
    await User.deleteOne({ _id: lea._id })
    expect((await client.get('/api/offers')).status).toBe(401)
  })

  it('lets only an administrator list users and change roles (SCRUM-15)', async () => {
    const { users } = seeded()
    expect((await as(app, users.admin).get('/api/users')).body).toHaveLength(7)
    expect((await as(app, users.staff).get('/api/users')).status).toBe(403)

    const setRole = (id, role) => as(app, users.admin).put(`/api/users/${id}/role`).send({ role })
    expect((await setRole(users.admin.id, 'student')).status).toBe(409)
    expect((await setRole(users.lea.id, 'recruiter')).status).toBe(409)
    expect((await setRole(users.ines.id, 'boss')).status).toBe(400)

    // Inès has no application: she can join the school staff, and her rights change at once.
    expect((await as(app, users.ines).get('/api/monitoring/students')).status).toBe(403)
    expect((await setRole(users.ines.id, 'school_staff')).body).toMatchObject({ role: 'school_staff', studentId: null })
    const rows = await as(app, users.ines).get('/api/monitoring/students')
    expect(rows.body.map(s => s.studentName)).toEqual(['Léa Martin', 'Hugo Bernard'])

    const back = await setRole(users.ines.id, 'student')
    expect(back.body.studentId).not.toBeNull()
  })
})
