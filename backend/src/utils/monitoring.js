/**
 * School monitoring: epic "School Monitoring" (SCRUM-10), stories SCRUM-30, 31, 43.
 * The internship status is computed from the applications, so it can never
 * be out of sync with them. Pure functions: the controller loads the data.
 */
export const INTERNSHIP_STATUSES = ['placed', 'applying', 'searching']

const IN_PROGRESS = ['pending', 'under_review', 'interview']

/**
 * placed    : at least one accepted application
 * applying  : no accepted application, at least one in progress
 * searching : nothing in progress, the school should help this student (SCRUM-31)
 */
export function internshipStatus (applications) {
  if (applications.some(a => a.status === 'accepted')) return 'placed'
  if (applications.some(a => IN_PROGRESS.includes(a.status))) return 'applying'
  return 'searching'
}

/**
 * One row per student. `applications` are application views
 * (see utils/views.js), so they already carry offerTitle and companyName.
 */
export function buildStudentStatuses (students, applications, { status, internships = [] } = {}) {
  return students
    .map(student => {
      const own = applications.filter(a => String(a.studentId) === String(student.id))
      const accepted = own.find(a => a.status === 'accepted')
      return {
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        program: student.program,
        internshipStatus: internshipStatus(own),
        applications: own.length,
        internship: accepted ? { offerTitle: accepted.offerTitle, companyName: accepted.companyName } : null,
        // Validation by the school (SCRUM-36): null until the student sends the file.
        validation: internships.find(i => String(i.studentId) === String(student.id))?.status ?? null
      }
    })
    .filter(row => status === undefined || row.internshipStatus === status)
}
