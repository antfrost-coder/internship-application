/**
 * In-app notifications (SCRUM-28, SCRUM-29). Everyone only sees their own.
 */
import { Notification } from '../models/index.js'

/** GET /api/notifications: newest first. */
export async function listNotifications (req, res, next) {
  try {
    res.status(200).json(await Notification.find({ userId: req.user._id }).sort({ createdAt: -1, _id: -1 }).limit(50))
  } catch (err) {
    next(err)
  }
}

/** PUT /api/notifications/read: marks all of them as read. */
export async function markAllAsRead (req, res, next) {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { $set: { isRead: true } })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
