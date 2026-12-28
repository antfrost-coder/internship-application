/** Words shown for the values stored in the database. */
export const ROLE_LABELS = {
  student: 'Student',
  recruiter: 'Recruiter',
  school_staff: 'School staff',
  admin: 'Administrator',
}

export const APPLICATION_LABELS = {
  pending: 'Submitted',
  under_review: 'Under review',
  interview: 'Interview',
  accepted: 'Accepted',
  rejected: 'Rejected',
}

export const VALIDATION_LABELS = {
  submitted: 'Waiting for the school',
  approved: 'Approved by the school',
  rejected: 'To correct',
}

export const INTERNSHIP_LABELS = {
  placed: 'Internship found',
  applying: 'Applying',
  searching: 'No internship',
}

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export const toList = (text) =>
  text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
