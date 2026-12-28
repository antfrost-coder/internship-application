/**
 * NotificationService of the SDD: creates in-app notifications.
 * Called by the controllers after the main change has been saved.
 */
import { Notification, User } from '../models/index.js'
import { ROLES } from './roles.js'

async function notify (userFilter, type, message) {
  const users = await User.find(userFilter).select('_id')
  await Notification.create(users.map(({ _id }) => ({ userId: _id, type, message })))
}

export const notifyCompany = (companyId, type, message) => notify({ companyId, role: ROLES.RECRUITER }, type, message)
export const notifyStudent = (studentId, type, message) => notify({ studentId, role: ROLES.STUDENT }, type, message)
export const notifySchool = (type, message) => notify({ role: ROLES.STAFF }, type, message)
