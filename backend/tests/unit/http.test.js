/**
 * Unit tests for src/utils/http.js (controller helpers). No database:
 * a malformed id is rejected before any query is sent.
 */
import { describe, it, expect, vi } from 'vitest'
import { findByIdOr404, checkedBody, idFilter } from '../../src/utils/http.js'

describe('findByIdOr404', () => {
  it('throws a 404 for a malformed id without querying the database', async () => {
    const Model = { findById: vi.fn() }
    await expect(findByIdOr404(Model, '42', 'Student')).rejects.toMatchObject({ status: 404, message: 'Student not found' })
    expect(Model.findById).not.toHaveBeenCalled()
  })

  it('returns the document, or throws a 404 when it does not exist', async () => {
    const doc = { name: 'DataNova' }
    const Model = { findById: vi.fn(async id => (id === '6650f1a2b3c4d5e6f7a8b9c0' ? doc : null)) }
    await expect(findByIdOr404(Model, '6650f1a2b3c4d5e6f7a8b9c0', 'Company')).resolves.toBe(doc)
    await expect(findByIdOr404(Model, '000000000000000000000000', 'Company')).rejects.toMatchObject({ status: 404 })
  })
})

describe('checkedBody', () => {
  const schema = { name: { type: 'string', required: true } }

  it('returns the cleaned fields of a valid body', () => {
    expect(checkedBody({ name: ' A ', extra: 1 }, schema)).toEqual({ name: 'A' })
  })

  it('throws a 400 with the validation message', () => {
    expect(() => checkedBody({}, schema)).toThrow('Missing required fields: name')
    try { checkedBody({}, schema) } catch (err) { expect(err.status).toBe(400) }
  })
})

describe('idFilter', () => {
  it('accepts undefined or a valid id, rejects anything else with a 400', () => {
    expect(idFilter(undefined, 'companyId')).toBeUndefined()
    expect(idFilter('6650f1a2b3c4d5e6f7a8b9c0', 'companyId')).toBe('6650f1a2b3c4d5e6f7a8b9c0')
    expect(() => idFilter('2', 'companyId')).toThrow('companyId must be a valid id (24 hexadecimal characters)')
  })
})
