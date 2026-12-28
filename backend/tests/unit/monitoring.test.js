/**
 * Unit tests for src/utils/monitoring.js (internship status, SCRUM-30 and SCRUM-31).
 */
import { describe, it, expect } from 'vitest'
import { internshipStatus, buildStudentStatuses } from '../../src/utils/monitoring.js'

describe('internshipStatus', () => {
  it('is placed, applying or searching depending on the applications', () => {
    expect(internshipStatus([{ status: 'rejected' }, { status: 'accepted' }])).toBe('placed')
    expect(internshipStatus([{ status: 'rejected' }, { status: 'pending' }])).toBe('applying')
    expect(internshipStatus([{ status: 'interview' }])).toBe('applying')
    expect(internshipStatus([{ status: 'rejected' }])).toBe('searching')
    expect(internshipStatus([])).toBe('searching')
  })
})

describe('buildStudentStatuses', () => {
  const students = [
    { id: 's1', firstName: 'Léa', lastName: 'Martin', program: 'A4 DIA' },
    { id: 's2', firstName: 'Inès', lastName: 'Petit', program: 'A4 CCC' }
  ]
  const applications = [
    { studentId: 's1', status: 'rejected', offerTitle: 'ML Intern', companyName: 'DataNova' },
    { studentId: 's1', status: 'accepted', offerTitle: 'Data Analyst Intern', companyName: 'DataNova' }
  ]

  it('gives one row per student with the accepted internship', () => {
    expect(buildStudentStatuses(students, applications)).toEqual([
      { studentId: 's1', studentName: 'Léa Martin', program: 'A4 DIA', internshipStatus: 'placed', applications: 2, internship: { offerTitle: 'Data Analyst Intern', companyName: 'DataNova' }, validation: null },
      { studentId: 's2', studentName: 'Inès Petit', program: 'A4 CCC', internshipStatus: 'searching', applications: 0, internship: null, validation: null }
    ])
  })

  it('adds the validation status given by the school', () => {
    const rows = buildStudentStatuses(students, applications, { internships: [{ studentId: 's1', status: 'approved' }] })
    expect(rows.map(r => r.validation)).toEqual(['approved', null])
  })

  it('keeps only the requested status', () => {
    expect(buildStudentStatuses(students, applications, { status: 'searching' }).map(r => r.studentId)).toEqual(['s2'])
  })
})
