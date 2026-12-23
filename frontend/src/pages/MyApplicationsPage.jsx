import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import useAction from '../hooks/useAction'
import useData from '../hooks/useData'
import Journey from '../components/Journey'
import { Badge, Dialog, ErrorText, Field, Loaded, Page } from '../components/ui'
import { VALIDATION_LABELS, formatDate } from '../labels'

const TONES = { submitted: 'wait', approved: 'good', rejected: 'bad' }

/** Status of each application (SCRUM-27) and internship file for the school (SCRUM-17, SCRUM-38). */
export default function MyApplicationsPage() {
  const applications = useData('/applications')
  const internships = useData('/internships')
  const [sending, setSending] = useState(null)
  const { run, busy, error } = useAction()

  const reload = () => {
    applications.reload()
    internships.reload()
  }
  const withdraw = (a) => {
    if (window.confirm(`Withdraw your application to ${a.offerTitle}?`)) {
      run(() => api.delete(`/applications/${a.id}`).then(reload))
    }
  }

  return (
    <Page title="My applications" intro="Follow each application up to the approval by your school.">
      <ErrorText>{error || internships.error}</ErrorText>
      <Loaded state={applications}>
        {(list) =>
          list.length === 0 ? (
            <p className="empty">
              You have not applied yet. <Link to="/offers">See the open offers</Link>
            </p>
          ) : (
            <ul className="rows">
              {[...list].reverse().map((a) => {
                const internship = internships.data?.find((i) => i.applicationId === a.id)
                const isOpen = !['accepted', 'rejected'].includes(a.status)
                return (
                  <li key={a.id} className="stacked">
                    <div className="row-line">
                      <div className="row-main">
                        <h2>{a.offerTitle}</h2>
                        <p className="meta">
                          {a.companyName}, applied on {formatDate(a.appliedAt)}
                        </p>
                      </div>
                      <div className="row-side">
                        {isOpen && (
                          <button type="button" className="quiet" disabled={busy} onClick={() => withdraw(a)}>
                            Withdraw
                          </button>
                        )}
                        {internship && <Badge tone={TONES[internship.status]}>{VALIDATION_LABELS[internship.status]}</Badge>}
                        {internships.data && a.status === 'accepted' && (!internship || internship.status === 'rejected') && (
                          <button type="button" onClick={() => setSending({ application: a, internship })}>
                            {internship ? 'Correct and resend' : 'Send to my school'}
                          </button>
                        )}
                      </div>
                    </div>
                    <Journey application={a} internship={internship} />
                    {internship?.comment && (
                      <p className="note">
                        <strong>Comment from the school:</strong> {internship.comment}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          )
        }
      </Loaded>
      {sending && <InternshipDialog {...sending} onClose={() => setSending(null)} onSent={reload} />}
    </Page>
  )
}

function InternshipDialog({ application, internship, onClose, onSent }) {
  const { run, busy, error } = useAction()
  const day = (value) => value?.slice(0, 10)

  async function submit(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    const ok = await run(() =>
      internship
        ? api.put(`/internships/${internship.id}`, body)
        : api.post('/internships', { ...body, applicationId: application.id }),
    )
    if (ok) {
      onSent()
      onClose()
    }
  }

  return (
    <Dialog title={`Internship at ${application.companyName}`} onClose={onClose}>
      <form onSubmit={submit}>
        {internship?.comment && <p className="note">To correct: {internship.comment}</p>}
        <div className="columns">
          <Field label="Start date" name="startDate" type="date" defaultValue={day(internship?.startDate)} required />
          <Field label="End date" name="endDate" type="date" defaultValue={day(internship?.endDate)} required />
        </div>
        <Field label="Company supervisor" name="supervisorName" defaultValue={internship?.supervisorName} required />
        <Field label="Supervisor email" name="supervisorEmail" type="email" defaultValue={internship?.supervisorEmail} required />
        <Field label="Missions" name="missions" as="textarea" rows="4" defaultValue={internship?.missions} required />
        <ErrorText>{error}</ErrorText>
        <button type="submit" disabled={busy}>
          Send to my school
        </button>
      </form>
    </Dialog>
  )
}
