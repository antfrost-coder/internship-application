/**
 * Unit tests for src/utils/metrics.js (no database: the counts are passed in).
 */
import { describe, it, expect } from 'vitest'
import { getMetrics, countsByValue } from '../../src/utils/metrics.js'

describe('getMetrics', () => {
  it('labels the status from the uptime (formatStatus)', () => {
    expect(getMetrics(10).status).toBe('warming-up')
    expect(getMetrics(120).status).toBe('healthy')
    expect(getMetrics(7200).status).toBe('steady')
  })

  it('rounds uptime, uses the given timestamp and returns the platform counts', () => {
    const m = getMetrics(61.7, new Date('2026-11-04T12:00:00Z'), { students: 3 })
    expect(m.uptimeSeconds).toBe(62)
    expect(m.timestamp).toBe('2026-11-04T12:00:00.000Z')
    expect(m.platform).toEqual({ students: 3 })
  })

  it('uses the real process uptime by default', () => {
    const m = getMetrics()
    expect(m.uptimeSeconds).toBeGreaterThanOrEqual(0)
    expect(m.platform).toEqual({})
  })
})

describe('countsByValue', () => {
  it('turns a $group result into an object with a 0 for missing values', () => {
    const groups = [{ _id: 'open', count: 2 }, { _id: 'closed', count: 1 }]
    expect(countsByValue(groups, ['open', 'closed'])).toEqual({ open: 2, closed: 1 })
    expect(countsByValue([{ _id: 'pending', count: 4 }], ['pending', 'accepted'])).toEqual({ pending: 4, accepted: 0 })
  })
})
