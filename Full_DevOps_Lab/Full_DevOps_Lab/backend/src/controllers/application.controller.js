/**
 * Application controller: Application Management (SCRUM-8, story SCRUM-42).
 * Every application is returned with studentName, offerTitle, companyId and companyName.
 */
import { Application, Student, Offer } from '../models/index.js'
import { APPLY_SCHEMA, APPLICATION_UPDATE_SCHEMA } from '../utils/schemas.js'
import { findByIdOr404, checkedBody, idFilter } from '../utils/http.js'
import { httpError } from '../utils/errorHandler.js'
import { applicationView } from '../utils/views.js'

const withDetails = query => query.withDetails()
const view = application => applicationView(application.toJSON())

/**
 * GET /api/applications?studentId=&offerId=&companyId=&status=
 * Student view (SCRUM-27) and recruiter view by offer or company (SCRUM-25).
 */
export async function listApplications (req, res, next) {
  try {
    const studentId = idFilter(req.query.studentId, 'studentId')
    let offerId = idFilter(req.query.offerId, 'offerId')
    const companyId = idFilter(req.query.companyId, 'companyId')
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
    res.status(200).json(view(await findByIdOr404(Application, req.params.id, 'Application', withDetails)))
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
    const { studentId, offerId, message } = checkedBody(req.body, APPLY_SCHEMA)
    if (!(await Student.exists({ _id: studentId }))) throw httpError(404, 'Student not found')
    const offer = await Offer.findById(offerId)
    if (!offer) throw httpError(404, 'Offer not found')
    if (offer.status !== 'open') throw httpError(409, 'This offer is closed')
    const created = await Application.create({ studentId, offerId, message })
    res.status(201).json(view(await created.populate(['studentId', { path: 'offerId', populate: { path: 'companyId' } }])))
  } catch (err) {
    next(err)
  }
}

/** PUT /api/applications/:id: the recruiter updates the status (SCRUM-26). */
export async function updateApplication (req, res, next) {
  try {
    const application = await findByIdOr404(Application, req.params.id, 'Application')
    application.set(checkedBody(req.body, APPLICATION_UPDATE_SCHEMA, { partial: true }))
    await application.save()
    res.status(200).json(view(await application.populate(['studentId', { path: 'offerId', populate: { path: 'companyId' } }])))
  } catch (err) {
    next(err)
  }
}

/** DELETE /api/applications/:id: the student withdraws. */
export async function deleteApplication (req, res, next) {
  try {
    const application = await findByIdOr404(Application, req.params.id, 'Application')
    await application.deleteOne()
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
