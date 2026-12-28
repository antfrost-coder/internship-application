import { useState } from 'react'
import { api, setToken } from '../api/client'
import useAction from '../hooks/useAction'
import { useSession } from '../hooks/useSession'
import { ErrorText, Field } from '../components/ui'

/** Log in (SCRUM-14) and sign up (SCRUM-13). */
export default function LoginPage() {
  const [isNew, setIsNew] = useState(false)
  // The key gives each form its own fields and error message.
  return <AccountForm key={isNew ? 'new' : 'login'} isNew={isNew} onSwitch={() => setIsNew(!isNew)} />
}

function AccountForm({ isNew, onSwitch }) {
  const { setUser } = useSession()
  const [role, setRole] = useState('student')
  const { run, busy, error } = useAction()

  function submit(e) {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.currentTarget))
    run(async () => {
      const { token, user } = await api.post(isNew ? '/auth/register' : '/auth/login', form)
      setToken(token)
      setUser(user)
    })
  }

  return (
    <div className="login">
      <section className="login-story">
        <span className="brand">
          <img src="/favicon.svg" alt="" width="32" height="32" /> Internship Application
        </span>
        <h1>One place, from the first application to the signed‑off internship.</h1>
        <ol className="story">
          <li>
            <strong>Students</strong> find offers that match their skills and follow every application.
          </li>
          <li>
            <strong>Companies</strong> publish offers and review their candidates.
          </li>
          <li>
            <strong>Schools</strong> see who still needs help and approve each internship.
          </li>
        </ol>
      </section>

      <main className="login-form">
        <h2>{isNew ? 'Create your account' : 'Log in'}</h2>
        <form onSubmit={submit}>
          {isNew && (
            <>
              <Field label="I am a" as="select" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="student">Student</option>
                <option value="recruiter">Recruiter</option>
              </Field>
              <div className="columns">
                <Field label="First name" name="firstName" autoComplete="given-name" required />
                <Field label="Last name" name="lastName" autoComplete="family-name" required />
              </div>
              {role === 'student' && <Field label="Program" name="program" placeholder="A4 DIA" required />}
            </>
          )}
          <Field label="Email" name="email" type="email" autoComplete="email" required />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete={isNew ? 'new-password' : 'current-password'}
            minLength={isNew ? 8 : undefined}
            hint={isNew ? 'At least 8 characters' : undefined}
            required
          />
          <ErrorText>{error}</ErrorText>
          <button type="submit" disabled={busy}>
            {isNew ? 'Create account' : 'Log in'}
          </button>
        </form>
        <p>
          {isNew ? 'Already registered?' : 'First visit?'}{' '}
          <button type="button" className="link" onClick={onSwitch}>
            {isNew ? 'Log in' : 'Create an account'}
          </button>
        </p>
      </main>
    </div>
  )
}
