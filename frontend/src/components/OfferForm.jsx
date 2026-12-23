// src/components/OfferForm.jsx
import { useState } from 'react'
import PropTypes from 'prop-types'

export default function OfferForm({ companies, onCreated }) {
  const [companyId, setCompanyId] = useState('')
  const [title, setTitle] = useState('')
  const [field, setField] = useState('')
  const [location, setLocation] = useState('')
  const [durationWeeks, setDurationWeeks] = useState('16')
  const [description, setDescription] = useState('')
  const [formError, setFormError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    const payload = {
      companyId,
      title,
      field,
      location,
      durationWeeks: Number(durationWeeks),
    }
    if (description.trim()) {
      payload.description = description.trim()
    }

    const res = await fetch('/api/offers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setFormError(data.error || data.message || `HTTP ${res.status}`)
      return
    }

    setCompanyId('')
    setTitle('')
    setField('')
    setLocation('')
    setDurationWeeks('16')
    setDescription('')
    onCreated()
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
      <h3>Add an internship offer</h3>
      {formError && <p style={{ color: 'red' }}>{formError}</p>}
      <select
        value={companyId}
        onChange={(e) => setCompanyId(e.target.value)}
        required
      >
        <option value="">Select a company</option>
        {companies.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name} ({c.city})
          </option>
        ))}
      </select>{' '}
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Offer title"
        required
      />{' '}
      <input
        value={field}
        onChange={(e) => setField(e.target.value)}
        placeholder="Field (e.g. Data)"
        required
      />{' '}
      <input
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Location (e.g. Paris)"
        required
      />{' '}
      <input
        type="number"
        min="1"
        max="52"
        value={durationWeeks}
        onChange={(e) => setDurationWeeks(e.target.value)}
        placeholder="Weeks"
        required
      />{' '}
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
      />{' '}
      <button type="submit">Add</button>
    </form>
  )
}

OfferForm.propTypes = {
  companies: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onCreated: PropTypes.func.isRequired,
}
