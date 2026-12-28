/**
 * Notification: epic "Notifications" (SCRUM-9), stories SCRUM-28 and SCRUM-29.
 */
import mongoose from 'mongoose'
import { schemaOptions } from './plugins.js'

export const NOTIFICATION_TYPES = ['new_application', 'application_status', 'internship_submitted', 'internship_decision']

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false }
  },
  schemaOptions
)

export default mongoose.model('Notification', notificationSchema, 'notifications')
