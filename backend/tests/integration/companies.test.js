/**
 * Integration tests for /api/companies (SCRUM-40).
 */
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { useTestDatabase, UNKNOWN_ID, as } from '../helpers/testDb.js'

const newCompany = { name: 'GreenGrid', sector: 'Energy', city: 'Nantes', contactEmail: 'Talent@GreenGrid.example.com' }

describe('Companies API (integration)', () => {
  const seeded = useTestDatabase()
  // These tests check the CRUD rules as an administrator; access rights are in access.test.js.
  const request = app => as(app, seeded().users.admin)

  it('GET returns all companies and filters by city', async () => {
    expect((await request(app).get('/api/companies')).body.map(c => c.name)).toEqual(['DataNova', 'CloudWorks'])
    expect((await request(app).get('/api/companies?city=lyon')).body.map(c => c.name)).toEqual(['CloudWorks'])
  })

  it('GET /:id returns one company or 404', async () => {
    const { dataNova } = seeded().companies
    expect((await request(app).get(`/api/companies/${dataNova.id}`)).body.name).toBe('DataNova')
    expect((await request(app).get(`/api/companies/${UNKNOWN_ID}`)).status).toBe(404)
  })

  it('POST creates a company profile with defaults and a lower-cased email (SCRUM-32)', async () => {
    const res = await request(app).post('/api/companies').send(newCompany)
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({
      ...newCompany, contactEmail: 'talent@greengrid.example.com', website: null, contactName: null, contactPhone: null
    })
  })

  it('POST returns 400 for missing or invalid fields', async () => {
    const missing = await request(app).post('/api/companies').send({ name: 'X' })
    expect(missing.status).toBe(400)
    expect(missing.body.message).toBe('Missing required fields: sector, city, contactEmail')
    const badSite = await request(app).post('/api/companies').send({ ...newCompany, website: 'greengrid' })
    expect(badSite.body.message).toBe('website must be an http(s) URL or null')
  })

  it('PUT updates company information and contacts (SCRUM-33, SCRUM-35)', async () => {
    const { cloudWorks } = seeded().companies
    const res = await request(app).put(`/api/companies/${cloudWorks.id}`).send({ city: 'Villeurbanne', contactPhone: '+33 4 00 00 00 00' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ name: 'CloudWorks', city: 'Villeurbanne', contactPhone: '+33 4 00 00 00 00' })
  })

  it('PUT returns 404 or 400 when appropriate', async () => {
    const { dataNova } = seeded().companies
    expect((await request(app).put(`/api/companies/${UNKNOWN_ID}`).send({ city: 'X' })).status).toBe(404)
    expect((await request(app).put(`/api/companies/${dataNova.id}`).send({})).status).toBe(400)
    expect((await request(app).put(`/api/companies/${dataNova.id}`).send({ contactEmail: 'bad' })).status).toBe(400)
  })

  it('lists the offers published by one company (SCRUM-34)', async () => {
    const { dataNova } = seeded().companies
    const res = await request(app).get(`/api/companies/${dataNova.id}/offers`)
    expect(res.status).toBe(200)
    expect(res.body.map(o => o.title)).toEqual(['Machine Learning Intern', 'Data Analyst Intern'])
    expect(res.body[0].companyName).toBe('DataNova')
    expect((await request(app).get(`/api/companies/${UNKNOWN_ID}/offers`)).status).toBe(404)
  })

  it('DELETE refuses a company that still has offers (409, model middleware), then removes it', async () => {
    const { cloudWorks } = seeded().companies
    const refused = await request(app).delete(`/api/companies/${cloudWorks.id}`)
    expect(refused.status).toBe(409)
    expect(refused.body.message).toBe('Company still has internship offers; delete them first')

    const created = await request(app).post('/api/companies').send(newCompany)
    expect((await request(app).delete(`/api/companies/${created.body.id}`)).status).toBe(204)
    expect((await request(app).delete(`/api/companies/${created.body.id}`)).status).toBe(404)
  })
})
