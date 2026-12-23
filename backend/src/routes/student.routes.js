/**
 * /api/students: Student Profile Management (SCRUM-6, story SCRUM-39).
 *  GET    /       200 list (filters ?program= & ?skill=)
 *  GET    /:id    200 | 404
 *  POST   /       201 | 400 invalid body | 409 email already used
 *  PUT    /:id    200 | 400 | 404 | 409   (profile, skills, CV)
 *  DELETE /:id    204 | 404 | 409 student still has applications
 */
import express from 'express'
import { listStudents, getStudent, createStudent, updateStudent, deleteStudent } from '../controllers/student.controller.js'

const router = express.Router()

router.get('/', listStudents)
router.get('/:id', getStudent)
router.post('/', createStudent)
router.put('/:id', updateStudent)
router.delete('/:id', deleteStudent)

export default router
