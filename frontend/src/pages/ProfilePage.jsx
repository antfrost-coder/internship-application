import { useState } from 'react'
import { api, downloadCv, uploadCv } from '../api/client'
import useAction from '../hooks/useAction'
import useData from '../hooks/useData'
import { useSession } from '../hooks/useSession'
import { ErrorText, Field, Loaded, Page } from '../components/ui'
import { toList } from '../labels'

/** Profile (SCRUM-16), skills (SCRUM-19) and CV (SCRUM-18). */
export default function ProfilePage() {
  const { user } = useSession()
  const profile = useData(`/students/${user.studentId}`)
  return (
    <Page title="My profile" intro="Companies see this page when you apply.">
      <Loaded state={profile}>
        {(student) => (
          <div className="split">
            <ProfileForm student={student} />
            <CvCard student={student} onChange={profile.reload} />
          </div>
        )}
      </Loaded>
    </Page>
  )
}

function ProfileForm({ student }) {
  const { user, setUser } = useSession()
  const { run, busy, error } = useAction()
  const [saved, setSaved] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setSaved(false)
    const { skills, ...form } = Object.fromEntries(new FormData(e.currentTarget))
    const ok = await run(async () => {
      const { firstName, lastName, email } = await api.put(`/students/${student.id}`, { ...form, skills: toList(skills) })
      setUser({ ...user, firstName, lastName, email })
    })
    setSaved(ok)
  }

  return (
    <form onSubmit={submit} onChange={() => setSaved(false)}>
      <div className="columns">
        <Field label="First name" name="firstName" defaultValue={student.firstName} required />
        <Field label="Last name" name="lastName" defaultValue={student.lastName} required />
      </div>
      <Field label="Email" name="email" type="email" defaultValue={student.email} required />
      <Field label="Program" name="program" defaultValue={student.program} required />
      <Field label="Skills" name="skills" defaultValue={student.skills.join(', ')} hint="Separate them with commas. They are compared with the offers." />
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy}>
        Save my profile
      </button>
      {saved && <p role="status">Profile saved.</p>}
    </form>
  )
}

function CvCard({ student, onChange }) {
  const { run, busy, error } = useAction()

  function upload(e) {
    const [file] = e.target.files
    e.target.value = ''
    if (file) run(() => uploadCv(student.id, file).then(onChange))
  }

  return (
    <section className="panel">
      <h2>CV</h2>
      {student.cvFileName ? (
        <p>
          <button type="button" className="link" onClick={() => run(() => downloadCv(student.id, student.cvFileName))}>
            {student.cvFileName}
          </button>
        </p>
      ) : (
        <p>No CV yet. Add one before you apply.</p>
      )}
      <Field
        label={student.cvFileName ? 'Replace the CV' : 'Add a CV'}
        type="file"
        accept="application/pdf"
        onChange={upload}
        disabled={busy}
        hint="PDF, 2 MB at most. Only your school and the companies you apply to can open it."
      />
      <ErrorText>{error}</ErrorText>
    </section>
  )
}
