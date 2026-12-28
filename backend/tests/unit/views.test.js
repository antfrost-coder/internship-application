/**
 * Unit tests for src/utils/views.js (API response shapes).
 */
import { describe, it, expect } from 'vitest'
import { offerView, applicationView } from '../../src/utils/views.js'

const company = { id: 'c1', name: 'DataNova' }
const offer = { id: 'o1', title: 'Data Analyst Intern', companyId: company }
const student = { id: 's1', firstName: 'Léa', lastName: 'Martin' }

describe('offerView', () => {
  it('replaces the populated company with its id and adds companyName', () => {
    expect(offerView(offer)).toEqual({ id: 'o1', title: 'Data Analyst Intern', companyId: 'c1', companyName: 'DataNova' })
  })

  it('keeps a plain id when the company was not loaded', () => {
    expect(offerView({ id: 'o1', companyId: 'c1' })).toEqual({ id: 'o1', companyId: 'c1', companyName: null })
    expect(offerView({ id: 'o1', companyId: null })).toEqual({ id: 'o1', companyId: null, companyName: null })
  })
})

describe('applicationView', () => {
  it('adds student, offer and company names', () => {
    expect(applicationView({ id: 'a1', status: 'pending', studentId: student, offerId: offer })).toEqual({
      id: 'a1',
      status: 'pending',
      studentId: 's1',
      offerId: 'o1',
      studentName: 'Léa Martin',
      offerTitle: 'Data Analyst Intern',
      companyId: 'c1',
      companyName: 'DataNova'
    })
  })

  it('returns null names when the references were not loaded', () => {
    expect(applicationView({ id: 'a1', studentId: 's1', offerId: 'o1' })).toMatchObject({
      studentId: 's1', offerId: 'o1', studentName: null, offerTitle: null, companyId: null, companyName: null
    })
    expect(applicationView({ id: 'a1', studentId: null, offerId: null })).toMatchObject({ studentName: null, companyId: null })
  })
})
