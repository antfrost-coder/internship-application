import { useState } from 'react'
import { api } from '../api/client'
import useAction from '../hooks/useAction'
import useData from '../hooks/useData'
import { useSession } from '../hooks/useSession'
import { ErrorText, Field, Loaded, Page } from '../components/ui'

/** Company profile: creation (SCRUM-32), information (SCRUM-33) and contacts (SCRUM-35). */
export default function CompanyPage() {
  const { user } = useSession()
  return user.companyId ? (
    <EditCompany id={user.companyId} />
  ) : (
    <Page title="Create your company" intro="You can publish offers as soon as this page is filled in.">
      <CompanyForm />
    </Page>
  )
}

function EditCompany({ id }) {
  const company = useData(`/companies/${id}`)
  return (
    <Page title="My company" intro="Students and schools see this information.">
      <Loaded state={company}>{(data) => <CompanyForm company={data} />}</Loaded>
    </Page>
  )
}

function CompanyForm({ company }) {
  const { user, setUser } = useSession()
  const { run, busy, error } = useAction()
  const [saved, setSaved] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setSaved(false)
    // Empty optional fields are left out.
    const body = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v.trim()))
    if (company) {
      setSaved(await run(() => api.put(`/companies/${company.id}`, body)))
    } else {
      run(async () => {
        const created = await api.post('/companies', body)
        setUser({ ...user, companyId: created.id })
      })
    }
  }

  return (
    <form onSubmit={submit} onChange={() => setSaved(false)} className="narrow">
      <Field label="Company name" name="name" defaultValue={company?.name} required />
      <div className="columns">
        <Field label="Sector" name="sector" defaultValue={company?.sector} required />
        <Field label="City" name="city" defaultValue={company?.city} required />
      </div>
      <Field label="Website" name="website" type="url" placeholder="https://" defaultValue={company?.website ?? ''} />
      <Field label="Contact person" name="contactName" defaultValue={company?.contactName ?? ''} />
      <div className="columns">
        <Field label="Contact email" name="contactEmail" type="email" defaultValue={company?.contactEmail} required />
        <Field label="Contact phone" name="contactPhone" type="tel" defaultValue={company?.contactPhone ?? ''} />
      </div>
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy}>
        {company ? 'Save the company' : 'Create the company'}
      </button>
      {saved && <p role="status">Company saved.</p>}
    </form>
  )
}
