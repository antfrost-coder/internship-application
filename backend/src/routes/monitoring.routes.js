/**
 * /api/monitoring: School Monitoring (SCRUM-10, story SCRUM-43). Read-only.
 *  GET /students                    200 every student with internshipStatus (SCRUM-30)
 *  GET /students?status=searching   200 students without an internship (SCRUM-31); also ?program=
 */
import express from 'express'
import { listStudentStatuses } from '../controllers/monitoring.controller.js'

const router = express.Router()

router.get('/students', listStudentStatuses)

export default router
