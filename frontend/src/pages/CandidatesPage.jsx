import { useState } from 'react'
import { api, downloadCv } from '../api/client'
import useAction from '../hooks/useAction'
import useData from '../hooks/useData'
import { Dialog, ErrorText, Field, Loaded, Page, Skills } from '../components/ui'
import { APPLICATION_LABELS, formatDate } from '../labels'

/** Applications received by the company (SCRUM-25) and their status (SCRUM-26). */
export default function CandidatesPage() {
  const applications = useData('/applications')
  const [status, setStatus] = useState('')
  const [open, setOpen] = useState(null)
  const { run, busy, error } = useAction()

  return (
    <Page title="Candidates" intro="The student is notified each time you change a status.">
      <div className="filters">
        <Field label="Status" as="select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          {Object.entries(APPLICATION_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
      </div>
      <ErrorText>{error}</ErrorText>
      <Loaded state={applications} empty="No application yet. They appear here as soon as a student applies.">
        {(list) => {
          const shown = list.filter((a) => !status || a.status === status).reverse()
          if (shown.length === 0) return <p className="empty">No application with this status.</p>
          return (
            <ul className="rows">
              {shown.map((a) => (
                <li key={a.id}>
                  <div className="row-main">
                    <h2>{a.studentName}</h2>
                    <p className="meta">
                      {a.offerTitle}, applied on {formatDate(a.appliedAt)}
                    </p>
                    {a.message && <p>{a.message}</p>}
                  </div>
                  <div className="row-side">
                    <button type="button" className="quiet" onClick={() => setOpen(a)}>
                      Profile and CV
                    </button>
                    <Field
                      label={`Status of ${a.studentName}`}
                      as="select"
                      value={a.status}
                      disabled={busy}
                      onChange={(e) => {
                        const next = e.target.value
                        run(() => api.put(`/applications/${a.id}`, { status: next }).then(applications.reload))
                      }}
                    >
                      {Object.entries(APPLICATION_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </Field>
                  </div>
                </li>
              ))}
            </ul>
          )
        }}
      </Loaded>
      {open && <CandidateDialog application={open} onClose={() => setOpen(null)} />}
    </Page>
  )
}

function CandidateDialog({ application, onClose }) {
  const student = useData(`/students/${application.studentId}`)
  const { run, busy, error } = useAction()
  return (
    <Dialog title={application.studentName} onClose={onClose}>
      <Loaded state={student}>
        {(s) => (
          <>
            <p>
              {s.program}, <a href={`mailto:${s.email}`}>{s.email}</a>
            </p>
            <Skills items={s.skills} />
            {s.cvFileName ? (
              <button type="button" disabled={busy} onClick={() => run(() => downloadCv(s.id, s.cvFileName))}>
                Download the CV
              </button>
            ) : (
              <p className="muted">This student has not uploaded a CV.</p>
            )}
            <ErrorText>{error}</ErrorText>
          </>
        )}
      </Loaded>
    </Dialog>
  )
}
