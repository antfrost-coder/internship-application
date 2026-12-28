import { useState } from 'react'
import { api } from '../api/client'
import useAction from '../hooks/useAction'
import useData from '../hooks/useData'
import { Badge, ErrorText, Field, Loaded, Page } from '../components/ui'
import { formatDate } from '../labels'

const LABELS = { submitted: 'To review', approved: 'Approved', rejected: 'Sent back' }
const TONES = { submitted: 'wait', approved: 'good', rejected: 'bad' }

/** Review of the accepted internships (SCRUM-36) and decision of the school (SCRUM-37). */
export default function ValidationsPage() {
  const internships = useData('/internships')
  return (
    <Page title="Validations" intro="Internships sent by the students once a company has accepted them.">
      <Loaded state={internships} empty="Nothing to review for now.">
        {(list) => (
          <ul className="rows">
            {[...list]
              .sort((a, b) => (b.status === 'submitted') - (a.status === 'submitted'))
              .map((i) => (
                <InternshipFile key={i.id} internship={i} onDecided={internships.reload} />
              ))}
          </ul>
        )}
      </Loaded>
    </Page>
  )
}

function InternshipFile({ internship: i, onDecided }) {
  const [comment, setComment] = useState('')
  const { run, busy, error } = useAction()
  const decide = (status) =>
    run(() =>
      api
        .put(`/internships/${i.id}/decision`, { status, ...(comment.trim() && { comment: comment.trim() }) })
        .then(onDecided),
    )

  return (
    <li className="stacked">
      <div className="row-line">
        <div className="row-main">
          <h2>{i.studentName}</h2>
          <p className="meta">
            {i.program}. {i.offerTitle} at {i.companyName}.
          </p>
        </div>
        <Badge tone={TONES[i.status]}>{LABELS[i.status]}</Badge>
      </div>
      <dl className="facts">
        <div>
          <dt>Dates</dt>
          <dd>
            {formatDate(i.startDate)} to {formatDate(i.endDate)}
          </dd>
        </div>
        <div>
          <dt>Supervisor</dt>
          <dd>
            {i.supervisorName}, <a href={`mailto:${i.supervisorEmail}`}>{i.supervisorEmail}</a>
          </dd>
        </div>
        <div>
          <dt>Missions</dt>
          <dd>{i.missions}</dd>
        </div>
      </dl>
      {i.status === 'submitted' ? (
        <div className="decision">
          <Field label="Comment for the student" value={comment} onChange={(e) => setComment(e.target.value)} hint="Required to send the file back" />
          <button type="button" disabled={busy} onClick={() => decide('approved')}>
            Approve
          </button>
          <button type="button" className="quiet danger" disabled={busy} onClick={() => decide('rejected')}>
            Send back
          </button>
        </div>
      ) : (
        i.comment && <p className="note">{i.comment}</p>
      )}
      <ErrorText>{error}</ErrorText>
    </li>
  )
}
