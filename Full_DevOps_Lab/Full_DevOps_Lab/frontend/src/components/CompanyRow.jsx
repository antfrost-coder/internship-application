// src/components/CompanyRow.jsx
import { useState } from 'react'
import PropTypes from 'prop-types'

export default function CompanyRow({ company, onDelete, onUpdateCity }) {
  const [editing, setEditing] = useState(false)
  const [newCity, setNewCity] = useState(company.city)

  async function handleSave() {
    if (!newCity.trim()) return
    await onUpdateCity(company._id, newCity.trim())
    setEditing(false)
  }

  return (
    <li style={{ marginBottom: '0.5rem' }}>
      <strong>{company.name}</strong> - {company.sector} ({company.city}) -{' '}
      <span>{company.contactEmail}</span>{' '}
      {editing ? (
        <>
          <input
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            placeholder="New city"
          />{' '}
          <button onClick={handleSave}>Save</button>{' '}
          <button onClick={() => setEditing(false)}>Cancel</button>
        </>
      ) : (
        <button onClick={() => setEditing(true)}>Edit city</button>
      )}{' '}
      <button onClick={() => onDelete(company._id)}>Delete</button>
    </li>
  )
}

CompanyRow.propTypes = {
  company: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    sector: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    contactEmail: PropTypes.string.isRequired,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onUpdateCity: PropTypes.func.isRequired,
}
