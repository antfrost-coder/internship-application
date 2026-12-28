/**
 * /api/applications: Application Management (SCRUM-8, story SCRUM-42).
 *  GET    /       200 list, filters ?studentId= ?offerId= ?companyId= ?status=
 *  GET    /:id    200 | 404
 *  POST   /       201 ("pending") | 400 | 404 student/offer | 409 closed offer or duplicate
 *  PUT    /:id    200 | 400 | 404   (recruiter: status; student: message)
 *  DELETE /:id    204 | 404   (the student withdraws)
 * Students only see their applications, recruiters only those sent to their company.
 */
import express from 'express'
import {
  listApplications, getApplication, apply, updateApplication, deleteApplication
} from '../controllers/application.controller.js'
import { authorize } from '../middleware/auth.js'
import { ROLES } from '../utils/roles.js'

const { STUDENT, RECRUITER, ADMIN } = ROLES
const router = express.Router()

router.get('/', listApplications)
router.get('/:id', getApplication)
router.post('/', authorize(STUDENT, ADMIN), apply)
router.put('/:id', authorize(STUDENT, RECRUITER, ADMIN), updateApplication)
router.delete('/:id', authorize(STUDENT, ADMIN), deleteApplication)

export default router
