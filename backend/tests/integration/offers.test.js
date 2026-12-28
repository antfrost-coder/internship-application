/**
 * Integration tests for /api/offers (SCRUM-41).
 */
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { Offer } from '../../src/models/index.js'
import { useTestDatabase, UNKNOWN_ID, as } from '../helpers/testDb.js'

describe('Offers API (integration)', () => {
  const seeded = useTestDatabase()
  // These tests check the CRUD rules as an administrator; access rights are in access.test.js.
  const request = app => as(app, seeded().users.admin)
  const newOffer = () => ({
    companyId: seeded().companies.cloudWorks.id, title: 'Cloud Security Intern', field: 'Cloud', location: 'Lyon', durationWeeks: 24
  })

  it('GET returns all offers, oldest first, with their company name', async () => {
    const res = await request(app).get('/api/offers')
    expect(res.status).toBe(200)
    expect(res.body.map(o => [o.title, o.companyName])).toEqual([
      ['Machine Learning Intern', 'DataNova'],
      ['Data Analyst Intern', 'DataNova'],
      ['DevOps Engineer Intern', 'CloudWorks']
    ])
    expect(res.body[0].companyId).toBe(seeded().companies.dataNova.id)
  })

  it('GET searches in title and description (SCRUM-22)', async () => {
    expect((await request(app).get('/api/offers?q=pipelines')).body.map(o => o.title)).toEqual(['DevOps Engineer Intern'])
    expect((await request(app).get('/api/offers?q=(')).body).toEqual([])
  })

  it('GET filters by location, field, status and company (SCRUM-23)', async () => {
    const { dataAnalyst, machineLearning, devOps } = seeded().offers
    const ids = async url => (await request(app).get(url)).body.map(o => o.id)
    expect(await ids('/api/offers?location=paris')).toEqual([machineLearning.id, dataAnalyst.id])
    expect(await ids('/api/offers?location=paris&status=open')).toEqual([dataAnalyst.id])
    expect(await ids('/api/offers?field=ai')).toEqual([machineLearning.id])
    expect(await ids(`/api/offers?companyId=${seeded().companies.cloudWorks.id}`)).toEqual([devOps.id])
    expect((await request(app).get('/api/offers?companyId=2')).status).toBe(400)
  })

  it('GET /:id returns one offer or 404', async () => {
    const { devOps } = seeded().offers
    expect((await request(app).get(`/api/offers/${devOps.id}`)).body).toMatchObject({ title: 'DevOps Engineer Intern', companyName: 'CloudWorks' })
    expect((await request(app).get(`/api/offers/${UNKNOWN_ID}`)).status).toBe(404)
  })

  it('POST creates an open offer published now (SCRUM-20)', async () => {
    const res = await request(app).post('/api/offers').send(newOffer())
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ ...newOffer(), status: 'open', description: null, closedAt: null, companyName: 'CloudWorks' })
    expect(Date.now() - Date.parse(res.body.publishedAt)).toBeLessThan(60_000)
  })

  it('POST returns 400 for invalid fields and 404 for an unknown company', async () => {
    expect((await request(app).post('/api/offers').send({ title: 'X' })).status).toBe(400)
    const weeks = await request(app).post('/api/offers').send({ ...newOffer(), durationWeeks: 80 })
    expect(weeks.body.message).toBe('durationWeeks must be an integer between 1 and 52')
    const company = await request(app).post('/api/offers').send({ ...newOffer(), companyId: UNKNOWN_ID })
    expect(company.status).toBe(404)
    expect(company.body.message).toBe('Company not found')
  })

  it('PUT closes an offer and the middleware records closedAt (SCRUM-21)', async () => {
    const { dataAnalyst } = seeded().offers
    const res = await request(app).put(`/api/offers/${dataAnalyst.id}`).send({ status: 'closed', durationWeeks: 26 })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ status: 'closed', durationWeeks: 26, title: 'Data Analyst Intern' })
    expect(res.body.closedAt).not.toBeNull()

    const reopened = await request(app).put(`/api/offers/${dataAnalyst.id}`).send({ status: 'open' })
    expect(reopened.body.closedAt).toBeNull()
    expect((await Offer.findById(dataAnalyst.id)).status).toBe('open')
  })

  it('PUT returns 404, 400 or 404 (company) when appropriate', async () => {
    const { dataAnalyst } = seeded().offers
    expect((await request(app).put(`/api/offers/${UNKNOWN_ID}`).send({ title: 'X' })).status).toBe(404)
    expect((await request(app).put(`/api/offers/${dataAnalyst.id}`).send({ status: 'draft' })).status).toBe(400)
    expect((await request(app).put(`/api/offers/${dataAnalyst.id}`).send({ companyId: UNKNOWN_ID })).body.message).toBe('Company not found')
  })

  it('DELETE removes an offer without applications (204), refuses one with applications (409)', async () => {
    const { machineLearning, devOps } = seeded().offers
    expect((await request(app).delete(`/api/offers/${machineLearning.id}`)).status).toBe(204)
    expect((await request(app).delete(`/api/offers/${machineLearning.id}`)).status).toBe(404)
    const refused = await request(app).delete(`/api/offers/${devOps.id}`)
    expect(refused.status).toBe(409)
    expect(refused.body.message).toBe('Offer still has applications; close it instead')
  })
})
