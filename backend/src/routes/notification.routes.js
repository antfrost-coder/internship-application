/**
 * /api/notifications: the signed-in user's notifications (SCRUM-28, SCRUM-29).
 *  GET /       200 list, newest first
 *  PUT /read   204 all marked as read
 */
import express from 'express'
import { listNotifications, markAllAsRead } from '../controllers/notification.controller.js'

const router = express.Router()

router.get('/', listNotifications)
router.put('/read', markAllAsRead)

export default router
