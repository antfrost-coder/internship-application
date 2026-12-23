/**
 * Integration tests for the system routes (no database needed).
 */
import request from 'supertest'
import { describe, it, expect, vi } from 'vitest'
import app from '../../src/app.js'

describe('System routes', () => {
  it('GET / and GET /health answer even without a database connection', async () => {
    expect((await request(app).get('/')).body.ok).toBe(true)
    const health = await request(app).get('/health')
    expect(health.status).toBe(200)
    expect(health.body).toEqual({ status: 'OK', database: 'disconnected' })
  })

  it('GET /version and GET /info read package.json and the runtime', async () => {
    const version = await request(app).get('/version')
    expect(version.headers['content-type']).toMatch(/application\/json/)
    expect(version.body.version).toMatch(/^\d+\.\d+\.\d+$/)
    const info = await request(app).get('/info')
    expect(info.body).toMatchObject({ name: 'internship-application-api', version: version.body.version })
    expect(info.body.node).toMatch(/^v\d+\.\d+\.\d+/)
    expect(info.body.uptime).toBeGreaterThanOrEqual(0)
  })

  it('GET /boom returns a generic 500 and logs the error', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await request(app).get('/boom')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: true, message: 'Internal Server Error' })
    expect(log).toHaveBeenCalled()
    log.mockRestore()
  })

  it('unknown routes and malformed JSON get the standard error shape', async () => {
    expect((await request(app).get('/api/nothing')).body).toEqual({ error: true, message: 'Route not found' })
    const bad = await request(app).post('/api/students').set('Content-Type', 'application/json').send('{"oops"')
    expect(bad.status).toBe(400)
    expect(bad.body.error).toBe(true)
  })
})
