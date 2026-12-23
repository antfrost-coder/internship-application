// src/components/ApplicationForm.jsx
import { useState } from 'react'
import PropTypes from 'prop-types'

export default function ApplicationForm({ students, offers, onCreated }) {
  const [studentId, setStudentId] = useState('')
  const [offerId, setOfferId] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    const payload = { studentId, offerId }
    if (message.trim()) {
      payload.message = message.trim()
    }

    const res = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setFormError(data.error || data.message || `HTTP ${res.status}`)
      return
    }

    setStudentId('')
    setOfferId('')
    setMessage('')
    onCreated()
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
      <h3>Submit an application</h3>
      {formError && <p style={{ color: 'red' }}>{formError}</p>}
      <select
        value={studentId}
        onChange={(e) => setStudentId(e.target.value)}
        required
      >
        <option value="">Select a student</option>
        {students.map((s) => (
          <option key={s._id} value={s._id}>
            {s.firstName} {s.lastName} ({s.program})
          </option>
        ))}
      </select>{' '}
      <select
        value={offerId}
        onChange={(e) => setOfferId(e.target.value)}
        required
      >
        <option value="">Select an offer</option>
        {offers.map((o) => (
          <option key={o._id} value={o._id}>
            {o.title} - {o.companyName || 'Unknown'} [{o.status}]
          </option>
        ))}
      </select>{' '}
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Motivation message (optional)"
      />{' '}
      <button type="submit">Apply</button>
    </form>
  )
}

ApplicationForm.propTypes = {
  students: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      firstName: PropTypes.string.isRequired,
      lastName: PropTypes.string.isRequired,
      program: PropTypes.string.isRequired,
    }),
  ).isRequired,
  offers: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      companyName: PropTypes.string,
      status: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onCreated: PropTypes.func.isRequired,
}
