/**
 * Student controller: Student Profile Management (SCRUM-6, story SCRUM-39).
 * Business logic lives here; the route file only maps URLs to these functions.
 */
import { Student, User, Cv, Notification } from '../models/index.js'
import { STUDENT_SCHEMA } from '../utils/schemas.js'
import { findByIdOr404, checkedBody } from '../utils/http.js'
import { httpError } from '../utils/errorHandler.js'
import { assertOwnStudent, assertCanReadStudent } from '../utils/access.js'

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
    const student = await findByIdOr404(Student, req.params.id, 'Student')
    await assertCanReadStudent(req.user, student._id)
    res.status(200).json(student)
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
    assertOwnStudent(req.user, student._id)
    student.set(checkedBody(req.body, STUDENT_SCHEMA, { partial: true }))
    if (await User.exists({ email: student.email, studentId: { $ne: student._id } })) {
      throw httpError(409, 'An account with this email already exists')
    }
    await student.save()
    // The account shows the same name and logs in with the same email.
    const { firstName, lastName, email } = student
    await User.updateOne({ studentId: student._id }, { $set: { firstName, lastName, email } })
    res.status(200).json(student)
  } catch (err) {
    next(err)
  }
}

/** DELETE /api/students/:id: 409 while the student has applications (model middleware). */
export async function deleteStudent (req, res, next) {
  try {
    const student = await findByIdOr404(Student, req.params.id, 'Student')
    await student.deleteOne()
    // Personal data goes with the profile (GDPR): CV, account and notifications.
    const account = await User.findOne({ studentId: student._id })
    await Cv.deleteOne({ studentId: student._id })
    if (account) {
      await Notification.deleteMany({ userId: account._id })
      await account.deleteOne()
    }
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

/** PUT /api/students/:id/cv: the body is the PDF itself, 2 MB at most (SCRUM-18). */
export async function uploadCv (req, res, next) {
  try {
    const student = await findByIdOr404(Student, req.params.id, 'Student')
    assertOwnStudent(req.user, student._id)
    // A PDF file always starts with "%PDF-", whatever its name says.
    if (!Buffer.isBuffer(req.body) || req.body.subarray(0, 5).toString() !== '%PDF-') {
      throw httpError(400, 'The CV must be a PDF file')
    }
    const fileName = String(req.query.fileName ?? 'cv.pdf').replace(/[^\p{L}\p{N} ._-]/gu, '_').slice(0, 100)
    await Cv.findOneAndUpdate({ studentId: student._id }, { $set: { fileName, data: req.body } }, { upsert: true })
    student.cvFileName = fileName
    res.status(200).json(await student.save())
  } catch (err) {
    next(err)
  }
}

/** GET /api/students/:id/cv: same access rule as the profile. */
export async function getCv (req, res, next) {
  try {
    const student = await findByIdOr404(Student, req.params.id, 'Student')
    await assertCanReadStudent(req.user, student._id)
    const cv = await Cv.findOne({ studentId: student._id })
    if (!cv) throw httpError(404, 'This student has not uploaded a CV')
    res.attachment(cv.fileName).type('application/pdf').send(cv.data)
  } catch (err) {
    next(err)
  }
}
