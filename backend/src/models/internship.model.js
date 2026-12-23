/**
 * Internship file sent to the school once an application is accepted:
 * epic "Internship Monitoring and Acceptation" (SCRUM-12), stories SCRUM-17, 36, 37, 38.
 */
import mongoose from 'mongoose'
import { schemaOptions, duplicateKeyAsConflict } from './plugins.js'

export const VALIDATION_STATUSES = ['submitted', 'approved', 'rejected']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const internshipSchema = new mongoose.Schema(
  {
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, unique: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    startDate: { type: Date, required: true },
    endDate: {
      type: Date,
      required: true,
      validate: {
        validator (value) { return value > this.startDate },
        message: 'endDate must be after startDate'
      }
    },
    supervisorName: { type: String, required: true, trim: true },
    supervisorEmail: { type: String, required: true, trim: true, lowercase: true, match: [EMAIL, 'supervisorEmail must be a valid email address'] },
    missions: { type: String, required: true, trim: true },
    status: { type: String, enum: VALIDATION_STATUSES, default: 'submitted' },
    comment: { type: String, default: null, trim: true },
    decidedAt: { type: Date, default: null }
  },
  schemaOptions
)

duplicateKeyAsConflict(internshipSchema, 'This internship has already been sent to the school')

/** Query helper: loads the student and the offer with its company. */
internshipSchema.query.withDetails = function () {
  return this.populate('studentId').populate({
    path: 'applicationId', populate: { path: 'offerId', populate: { path: 'companyId' } }
  })
}

export default mongoose.model('Internship', internshipSchema, 'internships')
