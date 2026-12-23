// src/components/StudentForm.jsx
import { useState } from 'react'
import PropTypes from 'prop-types'

export default function StudentForm({ onCreated }) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [program, setProgram] = useState('')
  const [skillsInput, setSkillsInput] = useState('')
  const [formError, setFormError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, email, program, skills }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setFormError(data.error || data.message || `HTTP ${res.status}`)
      return
    }

    setFirstName('')
    setLastName('')
    setEmail('')
    setProgram('')
    setSkillsInput('')
    onCreated()
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
      <h3>Add a student</h3>
      {formError && <p style={{ color: 'red' }}>{formError}</p>}
      <input
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        placeholder="First name"
        required
      />{' '}
      <input
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        placeholder="Last name"
        required
      />{' '}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />{' '}
      <input
        value={program}
        onChange={(e) => setProgram(e.target.value)}
        placeholder="Program (e.g. A4 DIA)"
        required
      />{' '}
      <input
        value={skillsInput}
        onChange={(e) => setSkillsInput(e.target.value)}
        placeholder="Skills (comma-separated)"
      />{' '}
      <button type="submit">Add</button>
    </form>
  )
}

StudentForm.propTypes = {
  onCreated: PropTypes.func.isRequired,
}
