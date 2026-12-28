/**
 * Shapes the JSON returned by the API from populated documents, so each
 * screen needs a single request. Pure functions: easy to unit test.
 */

/** Offer with its company name; `companyId` stays the id (not the whole company). */
export function offerView (offer) {
  const company = offer.companyId
  const populated = company !== null && typeof company === 'object' && 'name' in company
  return {
    ...offer,
    companyId: populated ? company.id : company,
    companyName: populated ? company.name : null
  }
}

/** Application with student, offer and company names (SCRUM-25, SCRUM-27). */
export function applicationView (application) {
  const student = application.studentId
  const offer = application.offerId
  const company = offer?.companyId
  return {
    ...application,
    studentId: student?.id ?? student,
    offerId: offer?.id ?? offer,
    studentName: student?.firstName ? `${student.firstName} ${student.lastName}` : null,
    offerTitle: offer?.title ?? null,
    companyId: company?.id ?? company ?? null,
    companyName: company?.name ?? null
  }
}

/** Internship file with the student, offer and company names (SCRUM-36). */
export function internshipView (internship) {
  const { applicationId: application, studentId: student, ...rest } = internship
  const { offerTitle, companyId, companyName } = applicationView(application)
  return {
    ...rest,
    applicationId: application.id,
    studentId: student.id,
    studentName: `${student.firstName} ${student.lastName}`,
    program: student.program,
    offerTitle,
    companyId,
    companyName,
    durationWeeks: application.offerId?.durationWeeks ?? null
  }
}
