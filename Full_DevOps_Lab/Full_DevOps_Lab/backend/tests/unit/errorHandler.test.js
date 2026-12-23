/**
 * Unit tests for src/utils/errorHandler.js.
 * We stub a minimal `res` object to capture status and body.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import mongoose from 'mongoose'
import { errorHandler, httpError, toHttpError } from '../../src/utils/errorHandler.js'
import { Offer } from '../../src/models/index.js'

function makeRes () {
  return {
    statusCode: 0,
    body: null,
    status (code) { this.statusCode = code; return this },
    json (obj) { this.body = obj; return this }
  }
}

describe('errorHandler', () => {
  afterEach(() => vi.restoreAllMocks())

  it('defaults to 500 with generic message', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = makeRes()
    errorHandler({}, {}, res, () => {})
    expect(res.statusCode).toBe(500)
    expect(res.body).toEqual({ error: true, message: 'Internal Server Error' })
  })

  it('uses provided status and message', () => {
    const res = makeRes()
    errorHandler({ status: 418, message: 'teapot' }, {}, res, () => {})
    expect(res.statusCode).toBe(418)
    expect(res.body).toEqual({ error: true, message: 'teapot' })
  })

  it('logs unexpected errors and hides their message (DEVOPS-14)', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const err = new Error('database password is wrong')
    const res = makeRes()
    errorHandler(err, {}, res, () => {})
    expect(log).toHaveBeenCalledWith(err)
    expect(res.statusCode).toBe(500)
    expect(res.body.message).toBe('Internal Server Error')
  })

  it('falls back to a generic message for a 4xx error without message', () => {
    const res = makeRes()
    errorHandler({ status: 400 }, {}, res, () => {})
    expect(res.body).toEqual({ error: true, message: 'Error' })
  })
})

describe('toHttpError (Mongoose errors)', () => {
  it('turns a ValidationError into a 400 with the first field message', async () => {
    const err = await new Offer({ title: 'X' }).validate().catch(e => e)
    expect(err).toBeInstanceOf(mongoose.Error.ValidationError)
    const { status, message } = toHttpError(err)
    expect(status).toBe(400)
    expect(message).toMatch(/is required/)
  })

  it('turns a CastError into a 400 and a duplicate key into a 409', () => {
    expect(toHttpError(new mongoose.Error.CastError('ObjectId', 'abc', 'companyId'))).toEqual({ status: 400, message: 'Invalid value for companyId' })
    expect(toHttpError({ code: 11000 })).toEqual({ status: 409, message: 'Duplicate value' })
  })

  it('keeps the status of an httpError and defaults to 500', () => {
    expect(toHttpError(httpError(404, 'Nope'))).toEqual({ status: 404, message: 'Nope' })
    expect(toHttpError(undefined)).toEqual({ status: 500, message: 'Error' })
    expect(toHttpError({ name: 'ValidationError', errors: {} })).toEqual({ status: 400, message: 'Invalid data' })
  })
})

describe('httpError', () => {
  it('creates an Error with a status', () => {
    const err = httpError(409, 'Conflict')
    expect(err).toBeInstanceOf(Error)
    expect(err.status).toBe(409)
    expect(err.message).toBe('Conflict')
  })
})
