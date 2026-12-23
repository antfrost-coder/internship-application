import { useDeferredValue, useState } from 'react'
import { api } from '../api/client'
import useAction from '../hooks/useAction'
import useData from '../hooks/useData'
import { useSession } from '../hooks/useSession'
import { Badge, Dialog, ErrorText, Field, Loaded, Page, Skills } from '../components/ui'

const unique = (items) => [...new Set(items)].sort()

/** Search (SCRUM-22), filters (SCRUM-23) and, for a student, the application (SCRUM-24). */
export default function OffersPage() {
  const { user } = useSession()
  return user.role === 'student' ? <StudentOffers /> : <OffersList title="Open offers" />
}

function StudentOffers() {
  const applications = useData('/applications')
  const [offer, setOffer] = useState(null)
  const applied = new Set(applications.data?.map((a) => a.offerId))

  return (
    <OffersList
      title="Find your internship"
      intro="Offers are sorted by how well your skills match."
      action={(o) =>
        applied.has(o.id) ? (
          <Badge tone="good">Applied</Badge>
        ) : (
          <button type="button" onClick={() => setOffer(o)} disabled={!applications.data}>
            Apply
          </button>
        )
      }
    >
      {offer && <ApplyDialog offer={offer} onClose={() => setOffer(null)} onApplied={applications.reload} />}
    </OffersList>
  )
}

function OffersList({ title, intro, action, children }) {
  const all = useData('/offers?status=open')
  const [q, setQ] = useState('')
  const [location, setLocation] = useState('')
  const [field, setField] = useState('')
  const query = new URLSearchParams({ status: 'open' })
  if (q.trim()) query.set('q', q.trim())
  if (location) query.set('location', location)
  if (field) query.set('field', field)
  const offers = useData(useDeferredValue(`/offers?${query}`))

  return (
    <Page title={title} intro={intro}>
      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <Field label="Search" type="search" placeholder="Title, description or skill" value={q} onChange={(e) => setQ(e.target.value)} />
        <Field label="Location" as="select" value={location} onChange={(e) => setLocation(e.target.value)}>
          <option value="">Everywhere</option>
          {unique(all.data?.map((o) => o.location) ?? []).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </Field>
        <Field label="Field" as="select" value={field} onChange={(e) => setField(e.target.value)}>
          <option value="">All fields</option>
          {unique(all.data?.map((o) => o.field) ?? []).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </Field>
      </form>
      <Loaded state={offers} empty="No open offer matches this search. Try fewer filters.">
        {(list) => (
          <ul className="rows">
            {[...list]
              .sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1))
              .map((o) => (
                <li key={o.id}>
                  <div className="row-main">
                    <h2>{o.title}</h2>
                    <p className="meta">
                      {o.companyName}, {o.location}. {o.field}, {o.durationWeeks} weeks.
                    </p>
                    {o.description && <p>{o.description}</p>}
                    <Skills items={o.requiredSkills} />
                  </div>
                  <div className="row-side">
                    {o.matchScore != null && <Match score={o.matchScore} />}
                    {action?.(o)}
                  </div>
                </li>
              ))}
          </ul>
        )}
      </Loaded>
      {children}
    </Page>
  )
}

const Match = ({ score }) => (
  <div className="match">
    <strong>{score}%</strong> skills match
    <meter min="0" max="100" value={score} aria-hidden="true" />
  </div>
)

function ApplyDialog({ offer, onClose, onApplied }) {
  const { run, busy, error } = useAction()

  async function submit(e) {
    e.preventDefault()
    const message = new FormData(e.currentTarget).get('message').trim()
    const ok = await run(() => api.post('/applications', { offerId: offer.id, ...(message && { message }) }))
    if (ok) {
      onApplied()
      onClose()
    }
  }

  return (
    <Dialog title={`Apply to ${offer.title}`} onClose={onClose}>
      <form onSubmit={submit}>
        <p>{offer.companyName} will see your profile, your skills and your CV.</p>
        <Field label="Message to the company (optional)" as="textarea" name="message" rows="5" />
        <ErrorText>{error}</ErrorText>
        <button type="submit" disabled={busy}>
          Send my application
        </button>
      </form>
    </Dialog>
  )
}
