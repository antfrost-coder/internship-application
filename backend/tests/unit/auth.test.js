/**
 * Unit tests for the token, role and matching helpers. No database needed.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import jwt from 'jsonwebtoken'
import { createToken, verifyToken } from '../../src/utils/token.js'
import { authorize } from '../../src/middleware/auth.js'
import { matchScore } from '../../src/utils/matching.js'
import { validate } from '../../src/utils/validate.js'
import { REGISTER_SCHEMA, INTERNSHIP_SCHEMA } from '../../src/utils/schemas.js'
import { User, Internship } from '../../src/models/index.js'

const ID = '6650f1a2b3c4d5e6f7a8b9c0'
afterEach(() => vi.unstubAllEnvs())

describe('tokens', () => {
  it('carry the user id and nothing personal', () => {
    const token = createToken(ID)
    expect(verifyToken(token)).toBe(ID)
    expect(Object.keys(jwt.decode(token)).sort()).toEqual(['exp', 'iat', 'sub'])
  })

  it('are refused when forged, expired or unsigned', () => {
    const forged = jwt.sign({}, 'another-secret', { subject: ID })
    const expired = jwt.sign({}, process.env.JWT_SECRET, { subject: ID, expiresIn: -1 })
    const unsigned = jwt.sign({}, '', { subject: ID, algorithm: 'none' })
    for (const token of [forged, expired, unsigned, 'abc']) {
      expect(() => verifyToken(token)).toThrow('Invalid or expired session')
    }
  })

  it('need a secret', () => {
    vi.stubEnv('JWT_SECRET', '')
    expect(() => createToken(ID)).toThrow('JWT_SECRET is not set')
  })
})

describe('authorize', () => {
  const run = (user, ...roles) => {
    const next = vi.fn()
    authorize(...roles)({ user }, {}, next)
    return next.mock.calls[0][0]
  }

  it('lets the listed roles through and stops the others', () => {
    expect(run({ role: 'admin' }, 'school_staff', 'admin')).toBeUndefined()
    expect(run({ role: 'student' }, 'school_staff', 'admin').status).toBe(403)
    expect(run(undefined, 'admin').status).toBe(403)
  })
})

describe('matchScore', () => {
  it('is the share of the required skills, ignoring case', () => {
    expect(matchScore(['python', 'Java'], ['Python', 'SQL'])).toBe(50)
    expect(matchScore(['Python', 'SQL'], ['SQL'])).toBe(100)
    expect(matchScore([], ['SQL'])).toBe(0)
    expect(matchScore(['SQL'], [])).toBeNull()
  })
})

describe('rules', () => {
  const account = { email: 'a@b.fr', password: 'long enough', firstName: 'A', lastName: 'B', role: 'student' }

  it('check the password length and refuse self-registered administrators', () => {
    expect(validate(account, REGISTER_SCHEMA)).toBeNull()
    expect(validate({ ...account, password: 'short' }, REGISTER_SCHEMA)).toContain('password must be')
    expect(validate({ ...account, password: 'é'.repeat(40) }, REGISTER_SCHEMA)).toContain('password must be')
    expect(validate({ ...account, role: 'admin' }, REGISTER_SCHEMA)).toBe('role must be one of: student, recruiter')
  })

  it('check dates', () => {
    expect(validate({ startDate: 'soon' }, INTERNSHIP_SCHEMA, { partial: true })).toBe('startDate must be a date (YYYY-MM-DD)')
  })
})

describe('models', () => {
  it('User never exposes the password hash', () => {
    const json = new User({ email: 'a@b.fr', passwordHash: 'secret-hash', firstName: 'A', lastName: 'B', role: 'student' }).toJSON()
    expect(JSON.stringify(json)).not.toContain('secret-hash')
  })

  it('Internship must end after it starts', async () => {
    const internship = new Internship({
      applicationId: ID, studentId: ID, startDate: '2027-04-01', endDate: '2027-03-01', supervisorName: 'X', supervisorEmail: 'x@y.fr', missions: 'Z'
    })
    await expect(internship.validate()).rejects.toThrow('endDate must be after startDate')
  })
})
