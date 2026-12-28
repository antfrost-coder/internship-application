/**
 * /api/students: Student Profile Management (SCRUM-6, story SCRUM-39).
 *  GET    /       200 list (filters ?program= & ?skill=)
 *  GET    /:id    200 | 404
 *  POST   /       201 | 400 invalid body | 409 email already used
 *  PUT    /:id    200 | 400 | 404 | 409   (profile, skills, CV)
 *  DELETE /:id    204 | 404 | 409 student still has applications
 *  GET    /:id/cv  200 PDF | 404      PUT /:id/cv  200 | 400 not a PDF | 413 too large (SCRUM-18)
 * Access: the student for their own profile, the school for all of them, a recruiter
 * for the candidates of their company. Creation and deletion: administrator.
 */
import express from 'express'
import {
  listStudents, getStudent, createStudent, updateStudent, deleteStudent, getCv, uploadCv
} from '../controllers/student.controller.js'
import { authorize } from '../middleware/auth.js'
import { ROLES } from '../utils/roles.js'

const { STUDENT, STAFF, ADMIN } = ROLES
const router = express.Router()

router.get('/', authorize(STAFF, ADMIN), listStudents)
router.get('/:id', getStudent)
router.post('/', authorize(ADMIN), createStudent)
router.put('/:id', authorize(STUDENT, ADMIN), updateStudent)
router.delete('/:id', authorize(ADMIN), deleteStudent)
router.get('/:id/cv', getCv)
router.put('/:id/cv', authorize(STUDENT, ADMIN), express.raw({ type: 'application/pdf', limit: '2mb' }), uploadCv)

export default router
