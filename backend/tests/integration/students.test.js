/**
 * Integration tests for /api/students (SCRUM-39): Express route → controller → Mongoose model → MongoDB.
 */
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { Student } from '../../src/models/index.js'
import { useTestDatabase, UNKNOWN_ID, as } from '../helpers/testDb.js'

const newStudent = { firstName: 'Nora', lastName: 'Diallo', email: 'nora.diallo@edu.devinci.fr', program: 'A4 DIA' }

describe('Students API (integration)', () => {
  const seeded = useTestDatabase()
  // These tests check the CRUD rules as an administrator; access rights are in access.test.js.
  const request = app => as(app, seeded().users.admin)

  it('creates a student, stores it in MongoDB and returns it in the list', async () => {
    const createRes = await request(app).post('/api/students').send(newStudent)
    expect(createRes.status).toBe(201)
    expect(createRes.body).toHaveProperty('_id')
    expect(createRes.body).toMatchObject({ ...newStudent, id: createRes.body._id, skills: [], cvUrl: null })
    expect(createRes.body).not.toHaveProperty('__v')

    expect(await Student.countDocuments({ email: newStudent.email })).toBe(1)

    const listRes = await request(app).get('/api/students')
    expect(listRes.status).toBe(200)
    expect(listRes.body.map(s => s.firstName)).toEqual(['Léa', 'Hugo', 'Inès', 'Nora'])
  })

  it('filters by program and by skill, case-insensitively (query helpers)', async () => {
    expect((await request(app).get('/api/students?program=a4 dia')).body.map(s => s.firstName)).toEqual(['Léa'])
    expect((await request(app).get('/api/students?skill=react')).body.map(s => s.firstName)).toEqual(['Hugo'])
    expect((await request(app).get('/api/students?skill=c%2B%2B')).body).toEqual([])
  })

  it('GET /:id returns one student, or 404 for an unknown or malformed id', async () => {
    const { lea } = seeded().students
    expect((await request(app).get(`/api/students/${lea.id}`)).body.lastName).toBe('Martin')
    const missing = await request(app).get(`/api/students/${UNKNOWN_ID}`)
    expect(missing.status).toBe(404)
    expect(missing.body).toEqual({ error: true, message: 'Student not found' })
    expect((await request(app).get('/api/students/42')).status).toBe(404)
  })

  it('POST returns 400 for missing or invalid fields', async () => {
    const missing = await request(app).post('/api/students').send({ firstName: 'Nora' })
    expect(missing.status).toBe(400)
    expect(missing.body.message).toBe('Missing required fields: lastName, email, program')
    const badEmail = await request(app).post('/api/students').send({ ...newStudent, email: 'nora' })
    expect(badEmail.body.message).toBe('email must be a valid email address')
  })

  it('POST returns 409 when the email is already used (unique index, any letter case)', async () => {
    const res = await request(app).post('/api/students').send({ ...newStudent, email: 'LEA.MARTIN@edu.devinci.fr' })
    expect(res.status).toBe(409)
    expect(res.body.message).toBe('A student with this email already exists')
  })

  it('PUT updates skills and CV, and the middleware removes duplicate skills (SCRUM-18, SCRUM-19)', async () => {
    const { hugo } = seeded().students
    const res = await request(app).put(`/api/students/${hugo.id}`)
      .send({ skills: ['JavaScript', 'React', 'node.js', 'react '], cvUrl: 'https://cv.example.com/hugo.pdf' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ id: hugo.id, skills: ['JavaScript', 'React', 'node.js'], cvUrl: 'https://cv.example.com/hugo.pdf' })
    expect((await Student.findById(hugo.id)).skills).toEqual(['JavaScript', 'React', 'node.js'])
  })

  it('PUT returns 404, 400 and 409 when appropriate', async () => {
    const { lea } = seeded().students
    expect((await request(app).put(`/api/students/${UNKNOWN_ID}`).send({ program: 'X' })).status).toBe(404)
    expect((await request(app).put(`/api/students/${lea.id}`).send({})).status).toBe(400)
    expect((await request(app).put(`/api/students/${lea.id}`).send({ skills: 'Python' })).status).toBe(400)
    expect((await request(app).put(`/api/students/${lea.id}`).send({ email: 'hugo.bernard@edu.devinci.fr' })).status).toBe(409)
    expect((await request(app).put(`/api/students/${lea.id}`).send({ email: 'lea.martin@edu.devinci.fr' })).status).toBe(200)
  })

  it('DELETE removes a student (204) or returns 404', async () => {
    const { ines } = seeded().students
    expect((await request(app).delete(`/api/students/${ines.id}`)).status).toBe(204)
    expect(await Student.exists({ _id: ines._id })).toBeNull()
    expect((await request(app).delete(`/api/students/${ines.id}`)).status).toBe(404)
  })
})
