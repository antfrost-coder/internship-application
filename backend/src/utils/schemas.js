/**
 * Request body rules for each entity, checked by validate() before anything
 * reaches the database, so the client gets a clear 400 message.
 * The Mongoose models (src/models) enforce the same rules a second time.
 */
import { OFFER_STATUSES } from '../models/offer.model.js'
import { APPLICATION_STATUSES } from '../models/application.model.js'
import { ALL_ROLES, SIGN_UP_ROLES } from './roles.js'

export const REGISTER_SCHEMA = {
  email: { type: 'email', required: true },
  password: { type: 'password', required: true },
  firstName: { type: 'string', required: true },
  lastName: { type: 'string', required: true },
  role: { type: 'enum', values: SIGN_UP_ROLES, required: true },
  program: { type: 'string' }
}

export const LOGIN_SCHEMA = {
  email: { type: 'email', required: true },
  password: { type: 'string', required: true }
}

export const ROLE_SCHEMA = { role: { type: 'enum', values: ALL_ROLES, required: true } }

export const STUDENT_SCHEMA = {
  firstName: { type: 'string', required: true },
  lastName: { type: 'string', required: true },
  email: { type: 'email', required: true },
  program: { type: 'string', required: true },
  skills: { type: 'stringArray' },
  cvUrl: { type: 'url' }
}

export const COMPANY_SCHEMA = {
  name: { type: 'string', required: true },
  sector: { type: 'string', required: true },
  city: { type: 'string', required: true },
  website: { type: 'url' },
  contactName: { type: 'string' },
  contactEmail: { type: 'email', required: true },
  contactPhone: { type: 'string' }
}

export const OFFER_SCHEMA = {
  companyId: { type: 'id', required: true },
  title: { type: 'string', required: true },
  field: { type: 'string', required: true },
  location: { type: 'string', required: true },
  durationWeeks: { type: 'int', min: 1, max: 52, required: true },
  description: { type: 'string' },
  requiredSkills: { type: 'stringArray' },
  status: { type: 'enum', values: OFFER_STATUSES }
}

/** Fields a student sends when applying (the status always starts as "pending"). */
export const APPLY_SCHEMA = {
  studentId: { type: 'id', required: true },
  offerId: { type: 'id', required: true },
  message: { type: 'string' }
}

/** Fields that can change afterwards (the recruiter decides, the student edits the message). */
export const APPLICATION_UPDATE_SCHEMA = {
  status: { type: 'enum', values: APPLICATION_STATUSES },
  message: { type: 'string' }
}

/** Internship information sent to the school (SCRUM-17). */
export const INTERNSHIP_SCHEMA = {
  applicationId: { type: 'id', required: true },
  startDate: { type: 'date', required: true },
  endDate: { type: 'date', required: true },
  supervisorName: { type: 'string', required: true },
  supervisorEmail: { type: 'email', required: true },
  missions: { type: 'string', required: true }
}

/** Decision of the school (SCRUM-37). */
export const DECISION_SCHEMA = {
  status: { type: 'enum', values: ['approved', 'rejected'], required: true },
  comment: { type: 'string' }
}
