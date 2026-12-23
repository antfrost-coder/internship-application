/**
 * Student: epic "Student Profile Management" (SCRUM-6), stories SCRUM-16, 18, 19, 39.
 */
import mongoose from 'mongoose'
import { schemaOptions, duplicateKeyAsConflict, preventDeleteWhileReferenced } from './plugins.js'
import { sameText } from '../utils/text.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL = /^https?:\/\/\S+$/

const studentSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, match: [EMAIL, 'email must be a valid email address'] },
    program: { type: String, required: true, trim: true },
    skills: { type: [String], default: [] },
    cvFileName: { type: String, default: null },
    cvUrl: { type: String, default: null, match: [URL, 'cvUrl must be an http(s) URL'] }
  },
  schemaOptions
)

studentSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`
})

/**
 * Middleware: before validation, clean the skills list (SCRUM-19):
 * trim each skill, drop empty ones and remove case-insensitive duplicates
 * ("Python", " python " → "Python").
 */
studentSchema.pre('validate', function () {
  const seen = new Set()
  this.skills = this.skills
    .map(skill => skill.trim())
    .filter(skill => skill !== '' && !seen.has(skill.toLowerCase()) && seen.add(skill.toLowerCase()))
})

duplicateKeyAsConflict(studentSchema, 'A student with this email already exists')
preventDeleteWhileReferenced(studentSchema, {
  childModel: 'Application',
  field: 'studentId',
  message: 'Student still has applications; withdraw them first'
})

/** Query helpers: Student.find().byProgram('A4 DIA').withSkill('python'). Undefined = no filter. */
studentSchema.query.byProgram = function (program) {
  return program === undefined ? this : this.where({ program: sameText(program) })
}
studentSchema.query.withSkill = function (skill) {
  return skill === undefined ? this : this.where({ skills: sameText(skill) })
}

export default mongoose.model('Student', studentSchema, 'students')
