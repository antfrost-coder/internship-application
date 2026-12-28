/**
 * Internship validation by the school: epic SCRUM-12.
 * accepted application → the student sends the file (SCRUM-17) → the school
 * reviews it (SCRUM-36) and approves or rejects it (SCRUM-37) → the student
 * sees the result (SCRUM-38) and can correct and resend a rejected file.
 */
import { Internship, Application } from '../models/index.js'
import { INTERNSHIP_SCHEMA, DECISION_SCHEMA } from '../utils/schemas.js'
import { findByIdOr404, checkedBody } from '../utils/http.js'
import { httpError } from '../utils/errorHandler.js'
import { internshipView } from '../utils/views.js'
import { assertOwnStudent } from '../utils/access.js'
import { notifySchool, notifyStudent } from '../utils/notify.js'
import { ROLES } from '../utils/roles.js'

const reload = async id => internshipView((await Internship.findById(id).withDetails()).toJSON())

/** GET /api/internships?status= : a student sees their own, the school sees all of them. */
export async function listInternships (req, res, next) {
  try {
    const filter = req.user.role === ROLES.STUDENT ? { studentId: req.user.studentId } : {}
    if (req.query.status !== undefined) filter.status = String(req.query.status)
    const internships = await Internship.find(filter).withDetails().sort({ updatedAt: -1 })
    res.status(200).json(internships.map(i => internshipView(i.toJSON())))
  } catch (err) {
    next(err)
  }
}

/** POST /api/internships (student) */
export async function submitInternship (req, res, next) {
  try {
    const data = checkedBody(req.body, INTERNSHIP_SCHEMA)
    const application = await findByIdOr404(Application, data.applicationId, 'Application')
    assertOwnStudent(req.user, application.studentId)
    if (application.status !== 'accepted') throw httpError(409, 'Only an accepted application can be sent to the school')
    const created = await Internship.create({ ...data, studentId: application.studentId })
    const view = await reload(created._id)
    await notifySchool('internship_submitted', `${view.studentName} sent an internship to validate: ${view.offerTitle} at ${view.companyName}`)
    res.status(201).json(view)
  } catch (err) {
    next(err)
  }
}

/** PUT /api/internships/:id (student): correct and resend a rejected file. */
export async function resubmitInternship (req, res, next) {
  try {
    const internship = await findByIdOr404(Internship, req.params.id, 'Internship')
    assertOwnStudent(req.user, internship.studentId)
    if (internship.status !== 'rejected') throw httpError(409, 'Only a rejected internship can be corrected')
    const { applicationId: _fixed, ...changes } = checkedBody(req.body, INTERNSHIP_SCHEMA, { partial: true })
    internship.set({ ...changes, status: 'submitted', comment: null, decidedAt: null })
    // Always re-check the end date, even when only the start date changed.
    internship.markModified('endDate')
    await internship.save()
    const view = await reload(internship._id)
    await notifySchool('internship_submitted', `${view.studentName} corrected their internship: ${view.offerTitle} at ${view.companyName}`)
    res.status(200).json(view)
  } catch (err) {
    next(err)
  }
}

/** PUT /api/internships/:id/decision (school): a rejection needs a comment. */
export async function decideInternship (req, res, next) {
  try {
    const { status, comment = null } = checkedBody(req.body, DECISION_SCHEMA)
    if (status === 'rejected' && !comment) throw httpError(400, 'Explain the rejection in a comment')
    const internship = await findByIdOr404(Internship, req.params.id, 'Internship')
    if (internship.status !== 'submitted') throw httpError(409, 'This internship has already been reviewed')
    internship.set({ status, comment, decidedAt: new Date() })
    await internship.save()
    const view = await reload(internship._id)
    await notifyStudent(internship.studentId, 'internship_decision', `The school ${status} your internship at ${view.companyName}`)
    res.status(200).json(view)
  } catch (err) {
    next(err)
  }
}
