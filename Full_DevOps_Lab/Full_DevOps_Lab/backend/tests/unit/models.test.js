/**
 * Unit tests for the Mongoose models, without a database:
 * schema validation and `pre('validate')` middleware run in memory with doc.validate(),
 * and query helpers are checked through the filter they build (query.getFilter()).
 */
import { describe, it, expect } from 'vitest'
import { Student, Company, Offer, Application } from '../../src/models/index.js'

const ID = '6650f1a2b3c4d5e6f7a8b9c0'

/** Runs the schema validation in memory and returns the ValidationError (or null). */
const validationError = doc => doc.validate().then(() => null, err => err)

describe('Student model', () => {
  const valid = { firstName: ' Léa ', lastName: 'Martin', email: 'LEA.Martin@Edu.Devinci.fr', program: 'A4 DIA' }

  it('trims names, lower-cases the email and sets defaults', async () => {
    const student = new Student(valid)
    await student.validate()
    expect(student.firstName).toBe('Léa')
    expect(student.email).toBe('lea.martin@edu.devinci.fr')
    expect(student.skills).toEqual([])
    expect(student.cvUrl).toBeNull()
    expect(student.fullName).toBe('Léa Martin')
  })

  it('middleware cleans the skills: trims, drops empty ones and duplicates', async () => {
    const student = new Student({ ...valid, skills: ['Python', ' python ', 'SQL', '  ', 'sql'] })
    await student.validate()
    expect(student.skills).toEqual(['Python', 'SQL'])
  })

  it('rejects a missing field, a bad email and a bad CV url', async () => {
    const err = await validationError(new Student({ ...valid, program: undefined, email: 'lea', cvUrl: 'cv.pdf' }))
    expect(Object.keys(err.errors).sort()).toEqual(['cvUrl', 'email', 'program'])
    expect(err.errors.email.message).toBe('email must be a valid email address')
  })

  it('query helpers build case-insensitive filters and ignore undefined values', () => {
    const filter = Student.find().byProgram('a4 dia').withSkill('c++').getFilter()
    expect(filter.program.test('A4 DIA')).toBe(true)
    expect(filter.skills.test('C++')).toBe(true)
    expect(Student.find().byProgram(undefined).withSkill(undefined).getFilter()).toEqual({})
  })

  it('JSON output has id and _id but no __v', () => {
    const json = new Student(valid).toJSON()
    expect(json.id).toBe(String(json._id))
    expect(json).not.toHaveProperty('__v')
  })
})

describe('Company model', () => {
  it('requires the contact email and validates the website', async () => {
    const err = await validationError(new Company({ name: 'X', sector: 'Y', city: 'Z', website: 'x.com' }))
    expect(Object.keys(err.errors).sort()).toEqual(['contactEmail', 'website'])
  })

  it('inCity query helper', () => {
    expect(Company.find().inCity('lyon').getFilter().city.test('Lyon')).toBe(true)
    expect(Company.find().inCity(undefined).getFilter()).toEqual({})
  })
})

describe('Offer model', () => {
  const valid = { companyId: ID, title: 'Data Analyst Intern', field: 'Data', location: 'Paris', durationWeeks: 24 }

  it('defaults to open, published now and not closed', async () => {
    const offer = new Offer(valid)
    await offer.validate()
    expect(offer.status).toBe('open')
    expect(offer.closedAt).toBeNull()
    expect(offer.publishedAt).toBeInstanceOf(Date)
  })

  it('enforces the duration and the status values', async () => {
    expect((await validationError(new Offer({ ...valid, durationWeeks: 60 }))).errors.durationWeeks.message)
      .toBe('durationWeeks must be an integer between 1 and 52')
    expect((await validationError(new Offer({ ...valid, durationWeeks: 2.5 }))).errors.durationWeeks.message)
      .toBe('durationWeeks must be an integer between 1 and 52')
    expect((await validationError(new Offer({ ...valid, status: 'draft' }))).errors.status).toBeDefined()
  })

  it('search and filterBy query helpers (SCRUM-22, SCRUM-23)', () => {
    const filter = Offer.find().search('pipe').filterBy({ location: 'paris', field: 'ai', status: 'open', companyId: ID }).getFilter()
    expect(filter.$or).toHaveLength(2)
    expect(filter.$or[0].title.test('CI/CD Pipelines')).toBe(true)
    expect(filter.location.test('Paris')).toBe(true)
    expect(filter.field.test('AI')).toBe(true)
    expect(filter).toMatchObject({ status: 'open', companyId: ID })
    expect(Offer.find().search('').filterBy().getFilter()).toEqual({})
    expect(Offer.find().search(undefined).getFilter()).toEqual({})
    expect(Offer.find().open().getFilter()).toEqual({ status: 'open' })
  })
})

describe('Application model', () => {
  it('starts as pending with no decision date', async () => {
    const application = new Application({ studentId: ID, offerId: ID })
    await application.validate()
    expect(application.status).toBe('pending')
    expect(application.decidedAt).toBeNull()
  })

  it('declares a unique index on (studentId, offerId)', () => {
    const unique = Application.schema.indexes().find(([fields]) => fields.studentId === 1 && fields.offerId === 1)
    expect(unique[1]).toMatchObject({ unique: true })
  })

  it('filterBy accepts single ids or arrays', () => {
    expect(Application.find().filterBy({ studentId: ID, offerId: [ID], status: 'accepted' }).getFilter())
      .toEqual({ studentId: ID, offerId: { $in: [ID] }, status: 'accepted' })
    expect(Application.find().filterBy().getFilter()).toEqual({})
  })
})
