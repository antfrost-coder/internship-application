/**
 * Student controller: Student Profile Management (SCRUM-6, story SCRUM-39).
 * Business logic lives here; the route file only maps URLs to these functions.
 */
import { Student } from '../models/index.js'
import { STUDENT_SCHEMA } from '../utils/schemas.js'
import { findByIdOr404, checkedBody } from '../utils/http.js'

/** GET /api/students?program=&skill= */
export async function listStudents (req, res, next) {
  try {
    const { program, skill } = req.query
    const students = await Student.find().byProgram(program).withSkill(skill).sort({ createdAt: 1, _id: 1 })
    res.status(200).json(students)
  } catch (err) {
    next(err)
  }
}

/** GET /api/students/:id */
export async function getStudent (req, res, next) {
  try {
    res.status(200).json(await findByIdOr404(Student, req.params.id, 'Student'))
  } catch (err) {
    next(err)
  }
}

/** POST /api/students: 409 if the email is taken (unique index, see the model). */
export async function createStudent (req, res, next) {
  try {
    const created = await Student.create(checkedBody(req.body, STUDENT_SCHEMA))
    res.status(201).json(created)
  } catch (err) {
    next(err)
  }
}

/** PUT /api/students/:id: partial update of the profile, skills or CV (SCRUM-16, 18, 19). */
export async function updateStudent (req, res, next) {
  try {
    const student = await findByIdOr404(Student, req.params.id, 'Student')
    student.set(checkedBody(req.body, STUDENT_SCHEMA, { partial: true }))
    res.status(200).json(await student.save())
  } catch (err) {
    next(err)
  }
}

/** DELETE /api/students/:id: 409 while the student has applications (model middleware). */
export async function deleteStudent (req, res, next) {
  try {
    const student = await findByIdOr404(Student, req.params.id, 'Student')
    await student.deleteOne()
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
