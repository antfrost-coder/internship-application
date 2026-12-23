/**
 * Application controller: Application Management (SCRUM-8, story SCRUM-42).
 * Every application is returned with studentName, offerTitle, companyId and companyName.
 */
import { Application, Student, Offer, Internship } from '../models/index.js'
import { APPLY_SCHEMA, APPLICATION_UPDATE_SCHEMA } from '../utils/schemas.js'
import { findByIdOr404, checkedBody, idFilter } from '../utils/http.js'
import { httpError } from '../utils/errorHandler.js'
import { applicationView } from '../utils/views.js'
import { isDecided } from '../models/application.model.js'
import { assertOwnStudent, assertOwnCompany, isSchool } from '../utils/access.js'
import { notifyCompany, notifyStudent } from '../utils/notify.js'
import { ROLES } from '../utils/roles.js'

const withDetails = query => query.withDetails()
const view = application => applicationView(application.toJSON())

/** Texts used in the notifications. */
const STATUS_LABELS = {
  pending: 'submitted', under_review: 'under review', interview: 'selected for an interview', accepted: 'accepted', rejected: 'rejected'
}

/** The student who applied, a recruiter of the company, or the school. */
function assertCanRead (user, application) {
  if (isSchool(user)) return
  if (user.role === ROLES.STUDENT) assertOwnStudent(user, application.studentId)
  else assertOwnCompany(user, application.companyId)
}

/** Once the file is at the school, the application behind it is frozen. */
async function assertNotSentToSchool (application) {
  if (await Internship.exists({ applicationId: application._id })) {
    throw httpError(409, 'This internship has been sent to the school: the application can no longer change')
  }
}

/**
 * GET /api/applications?studentId=&offerId=&companyId=&status=
 * Student view (SCRUM-27) and recruiter view by offer or company (SCRUM-25).
 * Students and recruiters are always limited to their own applications.
 */
export async function listApplications (req, res, next) {
  try {
    let studentId = idFilter(req.query.studentId, 'studentId')
    let offerId = idFilter(req.query.offerId, 'offerId')
    let companyId = idFilter(req.query.companyId, 'companyId')
    if (req.user.role === ROLES.STUDENT) studentId = String(req.user.studentId)
    if (req.user.role === ROLES.RECRUITER) {
      if (!req.user.companyId) return res.status(200).json([])
      companyId = String(req.user.companyId)
    }
    if (companyId !== undefined) {
      const companyOffers = await Offer.find().filterBy({ companyId }).distinct('_id')
      offerId = offerId === undefined
        ? companyOffers
        : companyOffers.filter(id => String(id) === offerId)
    }
    const applications = await Application.find()
      .filterBy({ studentId, offerId, status: req.query.status })
      .withDetails()
      .sort({ appliedAt: 1 })
    res.status(200).json(applications.map(view))
  } catch (err) {
    next(err)
  }
}

/** GET /api/applications/:id */
export async function getApplication (req, res, next) {
  try {
    const application = view(await findByIdOr404(Application, req.params.id, 'Application', withDetails))
    assertCanRead(req.user, application)
    res.status(200).json(application)
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/applications: a student applies (SCRUM-24). Starts as "pending".
 * 404 unknown student or offer, 409 closed offer, 409 duplicate (unique index).
 */
export async function apply (req, res, next) {
  try {
    // A student does not need to send their id: it comes from their account.
    const body = req.user.role === ROLES.STUDENT ? { studentId: String(req.user.studentId), ...req.body } : req.body
    const { studentId, offerId, message } = checkedBody(body, APPLY_SCHEMA)
    assertOwnStudent(req.user, studentId)
    if (!(await Student.exists({ _id: studentId }))) throw httpError(404, 'Student not found')
    const offer = await Offer.findById(offerId)
    if (!offer) throw httpError(404, 'Offer not found')
    if (offer.status !== 'open') throw httpError(409, 'This offer is closed')
    const created = await Application.create({ studentId, offerId, message })
    const result = view(await created.populate(['studentId', { path: 'offerId', populate: { path: 'companyId' } }]))
    await notifyCompany(result.companyId, 'new_application', `${result.studentName} applied to "${result.offerTitle}"`)
    res.status(201).json(result)
  } catch (err) {
    next(err)
  }
}

/** PUT /api/applications/:id: the recruiter updates the status (SCRUM-26), the student edits the message. */
export async function updateApplication (req, res, next) {
  try {
    const application = await findByIdOr404(Application, req.params.id, 'Application', withDetails)
    const before = view(application)
    assertCanRead(req.user, before)
    const changes = checkedBody(req.body, APPLICATION_UPDATE_SCHEMA, { partial: true })
    if (req.user.role === ROLES.STUDENT && changes.status !== undefined) throw httpError(403, 'Only the company can change the status')
    if (req.user.role === ROLES.RECRUITER && changes.message !== undefined) throw httpError(403, 'Only the student can change the message')
    const statusChanged = changes.status !== undefined && changes.status !== before.status
    if (statusChanged) await assertNotSentToSchool(application)
    application.set(changes)
    await application.save()
    const result = view(application)
    if (statusChanged) {
      await notifyStudent(result.studentId, 'application_status',
        `Your application to "${result.offerTitle}" (${result.companyName}) is now ${STATUS_LABELS[result.status]}`)
    }
    res.status(200).json(result)
  } catch (err) {
    next(err)
  }
}

/** DELETE /api/applications/:id: the student withdraws, as long as the company has not decided. */
export async function deleteApplication (req, res, next) {
  try {
    const application = await findByIdOr404(Application, req.params.id, 'Application')
    assertOwnStudent(req.user, application.studentId)
    if (req.user.role === ROLES.STUDENT && isDecided(application.status)) {
      throw httpError(409, 'The company has already decided: this application cannot be withdrawn')
    }
    await assertNotSentToSchool(application)
    await application.deleteOne()
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
