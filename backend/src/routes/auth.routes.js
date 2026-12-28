/**
 * /api/auth: accounts (SCRUM-13, SCRUM-14).
 *  POST /register   201 { token, user } | 400 | 409 email already used
 *  POST /login      200 { token, user } | 400 | 401
 *  GET  /me         200 | 401
 */
import express from 'express'
import { register, login, me } from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', authenticate, me)

export default router
