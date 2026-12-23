/**
 * Ownership rules: the role says what a user may do, these functions say on
 * which records. Users only reach the data they are authorized to see (SRS 3.2.2).
 */
import { ROLES } from './roles.js'
import { httpError } from './errorHandler.js'
import { Application, Offer } from '../models/index.js'

export const sameId = (a, b) => a != null && b != null && String(a) === String(b)
export const isSchool = user => user.role === ROLES.STAFF || user.role === ROLES.ADMIN

const denied = () => httpError(403, 'You do not have access to this record')

/** The student, or an administrator. */
export function assertOwnStudent (user, studentId) {
  if (user.role === ROLES.ADMIN) return
  if (user.role !== ROLES.STUDENT || !sameId(user.studentId, studentId)) throw denied()
}

/** A recruiter of the company, or an administrator. */
export function assertOwnCompany (user, companyId) {
  if (user.role === ROLES.ADMIN) return
  if (user.role !== ROLES.RECRUITER || !sameId(user.companyId, companyId)) throw denied()
}

export const companyOfferIds = companyId => Offer.find({ companyId }).distinct('_id')

/** Profile and CV: the student, the school, or a recruiter who received an application from them. */
export async function assertCanReadStudent (user, studentId) {
  if (isSchool(user) || sameId(user.studentId, studentId)) return
  if (user.role === ROLES.RECRUITER && user.companyId) {
    const offerId = { $in: await companyOfferIds(user.companyId) }
    if (await Application.exists({ studentId, offerId })) return
  }
  throw denied()
}
