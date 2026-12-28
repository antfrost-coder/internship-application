/** User roles defined in the SRS (section 2.3). */
export const ROLES = Object.freeze({
  STUDENT: 'student',
  RECRUITER: 'recruiter',
  STAFF: 'school_staff',
  ADMIN: 'admin'
})

export const ALL_ROLES = Object.freeze(Object.values(ROLES))

/** Roles anyone can pick when signing up; the others are given by an administrator (SCRUM-15). */
export const SIGN_UP_ROLES = Object.freeze([ROLES.STUDENT, ROLES.RECRUITER])
