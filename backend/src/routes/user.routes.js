/**
 * /api/users: administrator only (SCRUM-15).
 *  GET /            200 list
 *  PUT /:id/role    200 | 400 | 404 | 409 own account, or student with applications
 */
import express from 'express'
import { listUsers, changeRole } from '../controllers/auth.controller.js'
import { authorize } from '../middleware/auth.js'
import { ROLES } from '../utils/roles.js'

const router = express.Router()

router.use(authorize(ROLES.ADMIN))
router.get('/', listUsers)
router.put('/:id/role', changeRole)

export default router
