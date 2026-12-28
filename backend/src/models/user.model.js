/**
 * User account: epic "Authentication and User Management" (SCRUM-5), stories SCRUM-13, 14, 15.
 * The account holds the credentials and the role. The business profile lives in
 * Student (studentId) or Company (companyId).
 */
import mongoose from 'mongoose'
import { schemaOptions, duplicateKeyAsConflict } from './plugins.js'
import { ALL_ROLES } from '../utils/roles.js'

/** The password hash never leaves the server, whatever the route. */
const hidePassword = (_doc, json) => {
  delete json.passwordHash
  return json
}

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    passwordHash: { type: String, required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    role: { type: String, enum: ALL_ROLES, required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null }
  },
  { ...schemaOptions, toJSON: { ...schemaOptions.toJSON, transform: hidePassword } }
)

duplicateKeyAsConflict(userSchema, 'An account with this email already exists')

export default mongoose.model('User', userSchema, 'users')
