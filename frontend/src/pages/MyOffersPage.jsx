import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import useAction from '../hooks/useAction'
import useData from '../hooks/useData'
import { useSession } from '../hooks/useSession'
import { Badge, Dialog, ErrorText, Field, Loaded, Page, Skills } from '../components/ui'
import { formatDate, toList } from '../labels'

/** Offers of the recruiter's company (SCRUM-34): create (SCRUM-20), edit and close (SCRUM-21). */
export default function MyOffersPage() {
  const { user } = useSession()
  if (!user.companyId) {
    return (
      <Page title="My offers">
        <p className="empty">
          <Link to="/company">Create your company</Link> before you publish an offer.
        </p>
      </Page>
    )
  }
  return <CompanyOffers companyId={user.companyId} />
}

function CompanyOffers({ companyId }) {
  const offers = useData(`/companies/${companyId}/offers`)
  const [editing, setEditing] = useState(null)
  const { run, busy, error } = useAction()
  const change = (action) => run(() => action().then(offers.reload))

  return (
    <Page
      title="My offers"
      actions={
        <button type="button" onClick={() => setEditing({})}>
          New offer
        </button>
      }
    >
      <ErrorText>{error}</ErrorText>
      <Loaded state={offers} empty="No offer yet. Publish the first one with “New offer”.">
        {(list) => (
          <ul className="rows">
            {[...list].reverse().map((o) => (
              <li key={o.id}>
                <div className="row-main">
                  <h2>
                    {o.title} <Badge tone={o.status === 'open' ? 'good' : 'neutral'}>{o.status === 'open' ? 'Open' : 'Closed'}</Badge>
                  </h2>
                  <p className="meta">
                    {o.location}. {o.field}, {o.durationWeeks} weeks. Published on {formatDate(o.publishedAt)}.
                  </p>
                  <Skills items={o.requiredSkills} />
                </div>
                <div className="row-side">
                  <button type="button" className="quiet" onClick={() => setEditing(o)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="quiet"
                    disabled={busy}
                    onClick={() => change(() => api.put(`/offers/${o.id}`, { status: o.status === 'open' ? 'closed' : 'open' }))}
                  >
                    {o.status === 'open' ? 'Close' : 'Reopen'}
                  </button>
                  <button
                    type="button"
                    className="quiet danger"
                    disabled={busy}
                    onClick={() => window.confirm(`Delete ${o.title}?`) && change(() => api.delete(`/offers/${o.id}`))}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
      {editing && <OfferDialog offer={editing} companyId={companyId} onClose={() => setEditing(null)} onSaved={offers.reload} />}
    </Page>
  )
}

function OfferDialog({ offer, companyId, onClose, onSaved }) {
  const { run, busy, error } = useAction()

  async function submit(e) {
    e.preventDefault()
    const { durationWeeks, requiredSkills, ...form } = Object.fromEntries(new FormData(e.currentTarget))
    const body = { ...form, durationWeeks: Number(durationWeeks), requiredSkills: toList(requiredSkills) }
    const ok = await run(() => (offer.id ? api.put(`/offers/${offer.id}`, body) : api.post('/offers', { ...body, companyId })))
    if (ok) {
      onSaved()
      onClose()
    }
  }

  return (
    <Dialog title={offer.id ? 'Edit the offer' : 'New offer'} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="Title" name="title" defaultValue={offer.title} required />
        <div className="columns">
          <Field label="Field" name="field" placeholder="Data" defaultValue={offer.field} required />
          <Field label="Location" name="location" defaultValue={offer.location} required />
        </div>
        <Field label="Duration in weeks" name="durationWeeks" type="number" min="1" max="52" defaultValue={offer.durationWeeks ?? 24} required />
        <Field label="Required skills" name="requiredSkills" defaultValue={offer.requiredSkills?.join(', ')} hint="Separate them with commas" />
        <Field label="Description" name="description" as="textarea" rows="4" defaultValue={offer.description ?? ''} required />
        <ErrorText>{error}</ErrorText>
        <button type="submit" disabled={busy}>
          {offer.id ? 'Save the offer' : 'Publish the offer'}
        </button>
      </form>
    </Dialog>
  )
}
