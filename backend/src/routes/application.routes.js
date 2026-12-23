/**
 * /api/applications: Application Management (SCRUM-8, story SCRUM-42).
 *  GET    /       200 list, filters ?studentId= ?offerId= ?companyId= ?status=
 *  GET    /:id    200 | 404
 *  POST   /       201 ("pending") | 400 | 404 student/offer | 409 closed offer or duplicate
 *  PUT    /:id    200 | 400 | 404   (status pending/accepted/rejected, message)
 *  DELETE /:id    204 | 404   (the student withdraws)
 */
import express from 'express'
import {
  listApplications, getApplication, apply, updateApplication, deleteApplication
} from '../controllers/application.controller.js'

const router = express.Router()

router.get('/', listApplications)
router.get('/:id', getApplication)
router.post('/', apply)
router.put('/:id', updateApplication)
router.delete('/:id', deleteApplication)

export default router
