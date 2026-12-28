/**
 * Application: epic "Application Management" (SCRUM-8), stories SCRUM-24, 25, 26, 27, 42.
 * Links a student to an offer.
 */
import mongoose from 'mongoose'
import { schemaOptions, duplicateKeyAsConflict } from './plugins.js'

export const APPLICATION_STATUSES = ['pending', 'under_review', 'interview', 'accepted', 'rejected']

/** The recruiter has made a final decision. */
export const isDecided = status => status === 'accepted' || status === 'rejected'

const applicationSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    offerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Offer', required: true, index: true },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'pending' },
    message: { type: String, default: null, trim: true },
    appliedAt: { type: Date, default: Date.now },
    decidedAt: { type: Date, default: null }
  },
  schemaOptions
)

/** A student applies at most once to the same offer: enforced by the database itself. */
applicationSchema.index({ studentId: 1, offerId: 1 }, { unique: true })

/**
 * Middleware: when the recruiter accepts or rejects (SCRUM-26), record the
 * decision date; moving back to an earlier step clears it.
 */
applicationSchema.pre('save', function () {
  if (this.isNew || !this.isModified('status')) return
  this.decidedAt = isDecided(this.status) ? new Date() : null
})

duplicateKeyAsConflict(applicationSchema, 'The student has already applied to this offer')

const oneOrMany = value => (Array.isArray(value) ? { $in: value } : value)

/** Query helper: filters by student(s), offer(s) or status. Ids may be arrays. */
applicationSchema.query.filterBy = function ({ studentId, offerId, status } = {}) {
  const filter = {}
  if (studentId !== undefined) filter.studentId = oneOrMany(studentId)
  if (offerId !== undefined) filter.offerId = oneOrMany(offerId)
  if (status !== undefined) filter.status = status
  return this.where(filter)
}

/** Query helper: loads the student, the offer and the offer's company in one call. */
applicationSchema.query.withDetails = function () {
  return this.populate('studentId').populate({ path: 'offerId', populate: { path: 'companyId' } })
}

export default mongoose.model('Application', applicationSchema, 'applications')
