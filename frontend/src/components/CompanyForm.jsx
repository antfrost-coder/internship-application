// src/components/CompanyForm.jsx
import { useState } from 'react'
import PropTypes from 'prop-types'

export default function CompanyForm({ onCreated }) {
  const [name, setName] = useState('')
  const [sector, setSector] = useState('')
  const [city, setCity] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [formError, setFormError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    const res = await fetch('/api/companies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, sector, city, contactEmail }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setFormError(data.error || data.message || `HTTP ${res.status}`)
      return
    }

    setName('')
    setSector('')
    setCity('')
    setContactEmail('')
    onCreated()
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
      <h3>Add a company</h3>
      {formError && <p style={{ color: 'red' }}>{formError}</p>}
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Company name"
        required
      />{' '}
      <input
        value={sector}
        onChange={(e) => setSector(e.target.value)}
        placeholder="Sector (e.g. Tech)"
        required
      />{' '}
      <input
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="City (e.g. Paris)"
        required
      />{' '}
      <input
        type="email"
        value={contactEmail}
        onChange={(e) => setContactEmail(e.target.value)}
        placeholder="Contact email"
        required
      />{' '}
      <button type="submit">Add</button>
    </form>
  )
}

CompanyForm.propTypes = {
  onCreated: PropTypes.func.isRequired,
}
