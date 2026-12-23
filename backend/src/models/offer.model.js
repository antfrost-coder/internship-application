/**
 * Internship offer: epic "Internship Offer Management" (SCRUM-7),
 * stories SCRUM-20, 21, 22, 23, 34, 41.
 */
import mongoose from 'mongoose'
import { schemaOptions, preventDeleteWhileReferenced } from './plugins.js'
import { sameText, containsText } from '../utils/text.js'

export const OFFER_STATUSES = ['open', 'closed']

const offerSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    title: { type: String, required: true, trim: true },
    field: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    durationWeeks: {
      type: Number,
      required: true,
      min: [1, 'durationWeeks must be an integer between 1 and 52'],
      max: [52, 'durationWeeks must be an integer between 1 and 52'],
      validate: { validator: Number.isInteger, message: 'durationWeeks must be an integer between 1 and 52' }
    },
    description: { type: String, default: null, trim: true },
    requiredSkills: { type: [String], default: [] },
    status: { type: String, enum: OFFER_STATUSES, default: 'open' },
    publishedAt: { type: Date, default: Date.now },
    closedAt: { type: Date, default: null }
  },
  schemaOptions
)

/**
 * Middleware: keep `closedAt` in sync with `status`. Closing an offer
 * records when it happened; reopening it clears the date.
 */
offerSchema.pre('save', function () {
  if (!this.isModified('status')) return
  this.closedAt = this.status === 'closed' ? new Date() : null
})

preventDeleteWhileReferenced(offerSchema, {
  childModel: 'Application',
  field: 'offerId',
  message: 'Offer still has applications; close it instead'
})

/** Query helper: search words in the title, the description or the skills (SCRUM-22). */
offerSchema.query.search = function (q) {
  if (q === undefined || q === '') return this
  return this.where({ $or: [{ title: containsText(q) }, { description: containsText(q) }, { requiredSkills: containsText(q) }] })
}

/** Query helper: filters by location, field, status or company (SCRUM-23, SCRUM-34). */
offerSchema.query.filterBy = function ({ location, field, status, companyId } = {}) {
  const filter = {}
  if (location !== undefined) filter.location = sameText(location)
  if (field !== undefined) filter.field = sameText(field)
  if (status !== undefined) filter.status = status
  if (companyId !== undefined) filter.companyId = companyId
  return this.where(filter)
}

/** Query helper: only offers students can still apply to. */
offerSchema.query.open = function () {
  return this.where({ status: 'open' })
}

export default mongoose.model('Offer', offerSchema, 'offers')
