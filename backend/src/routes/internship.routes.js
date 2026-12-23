/**
 * /api/internships: validation of accepted internships by the school (SCRUM-12).
 *  GET  /               200 own files (student) or all (school), filter ?status=
 *  POST /               201 | 400 | 404 | 409 application not accepted, or already sent
 *  PUT  /:id            200 | 404 | 409 not rejected   (student corrects and resends)
 *  PUT  /:id/decision   200 | 400 | 404 | 409 already reviewed   (school)
 */
import express from 'express'
import {
  listInternships, submitInternship, resubmitInternship, decideInternship
} from '../controllers/internship.controller.js'
import { authorize } from '../middleware/auth.js'
import { ROLES } from '../utils/roles.js'

const { STUDENT, STAFF, ADMIN } = ROLES
const router = express.Router()

router.get('/', authorize(STUDENT, STAFF, ADMIN), listInternships)
router.post('/', authorize(STUDENT, ADMIN), submitInternship)
router.put('/:id', authorize(STUDENT, ADMIN), resubmitInternship)
router.put('/:id/decision', authorize(STAFF, ADMIN), decideInternship)

export default router
