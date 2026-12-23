/**
 * Monitoring controller: School Monitoring (SCRUM-10, story SCRUM-43) and platform metrics.
 */
import {
  Student, Company, Offer, Application, Internship, OFFER_STATUSES, APPLICATION_STATUSES
} from '../models/index.js'
import { INTERNSHIP_STATUSES, buildStudentStatuses } from '../utils/monitoring.js'
import { getMetrics, countsByValue } from '../utils/metrics.js'
import { applicationView } from '../utils/views.js'
import { httpError } from '../utils/errorHandler.js'

async function studentStatuses ({ status, program } = {}) {
  const students = await Student.find().byProgram(program).sort({ createdAt: 1, _id: 1 })
  const applications = await Application.find().filterBy({ studentId: students.map(s => s._id) }).withDetails()
  const internships = await Internship.find({ studentId: { $in: students.map(s => s._id) } }).sort({ updatedAt: -1 })
  return buildStudentStatuses(
    students.map(s => s.toJSON()),
    applications.map(a => applicationView(a.toJSON())),
    { status, internships }
  )
}

const countByStatus = Model => Model.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])

/**
 * GET /api/monitoring/students?status=&program=
 * Every student with internshipStatus (SCRUM-30); ?status=searching lists students without an internship (SCRUM-31).
 */
export async function listStudentStatuses (req, res, next) {
  try {
    const { status, program } = req.query
    if (status !== undefined && !INTERNSHIP_STATUSES.includes(status)) {
      throw httpError(400, `status must be one of: ${INTERNSHIP_STATUSES.join(', ')}`)
    }
    res.status(200).json(await studentStatuses({ status, program }))
  } catch (err) {
    next(err)
  }
}

/** GET /api/metrics: system status + counts read from MongoDB. */
export async function metrics (_req, res, next) {
  try {
    const [students, companies, searching, offers, applications] = await Promise.all([
      Student.countDocuments(),
      Company.countDocuments(),
      studentStatuses({ status: 'searching' }),
      countByStatus(Offer),
      countByStatus(Application)
    ])
    res.status(200).json(getMetrics(process.uptime(), new Date(), {
      students,
      studentsWithoutInternship: searching.length,
      companies,
      offers: countsByValue(offers, OFFER_STATUSES),
      applications: countsByValue(applications, APPLICATION_STATUSES)
    }))
  } catch (err) {
    next(err)
  }
}
