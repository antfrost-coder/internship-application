import { useState } from 'react'
import useData from '../hooks/useData'
import { Badge, Loaded, Page } from '../components/ui'
import { INTERNSHIP_LABELS, VALIDATION_LABELS } from '../labels'

const TONES = { placed: 'good', applying: 'wait', searching: 'bad' }

/** Progress of every student (SCRUM-30) and students without an internship (SCRUM-31). */
export default function MonitoringPage() {
  const students = useData('/monitoring/students')
  const [status, setStatus] = useState('')

  return (
    <Page title="Students" intro="Computed from the applications, always up to date.">
      <Loaded state={students} empty="No student is registered yet.">
        {(list) => (
          <>
            <div className="totals" role="group" aria-label="Filter by situation">
              {Object.entries(INTERNSHIP_LABELS).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`total ${TONES[value]}`}
                  aria-pressed={status === value}
                  onClick={() => setStatus(status === value ? '' : value)}
                >
                  <strong>{list.filter((s) => s.internshipStatus === value).length}</strong> {label}
                </button>
              ))}
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Program</th>
                    <th>Situation</th>
                    <th>Applications</th>
                    <th>Internship</th>
                    <th>Validation</th>
                  </tr>
                </thead>
                <tbody>
                  {list
                    .filter((s) => !status || s.internshipStatus === status)
                    .map((s) => (
                      <tr key={s.studentId}>
                        <td>
                          <strong>{s.studentName}</strong>
                        </td>
                        <td>{s.program}</td>
                        <td>
                          <Badge tone={TONES[s.internshipStatus]}>{INTERNSHIP_LABELS[s.internshipStatus]}</Badge>
                        </td>
                        <td>{s.applications}</td>
                        <td>{s.internship ? `${s.internship.offerTitle}, ${s.internship.companyName}` : ''}</td>
                        <td>{s.internship ? (VALIDATION_LABELS[s.validation] ?? 'File not sent') : ''}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Loaded>
    </Page>
  )
}
