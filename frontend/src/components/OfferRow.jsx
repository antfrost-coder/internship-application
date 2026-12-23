// src/components/OfferRow.jsx
import PropTypes from 'prop-types'

export default function OfferRow({ offer, onDelete, onToggleStatus }) {
  return (
    <li style={{ marginBottom: '0.5rem' }}>
      <strong>{offer.title}</strong> ({offer.companyName || 'Unknown company'}) -{' '}
      {offer.field} - {offer.location} - {offer.durationWeeks} weeks -{' '}
      <span>[{offer.status}]</span>{' '}
      <button onClick={() => onToggleStatus(offer._id, offer.status)}>
        {offer.status === 'open' ? 'Close' : 'Reopen'}
      </button>{' '}
      <button onClick={() => onDelete(offer._id)}>Delete</button>
    </li>
  )
}

OfferRow.propTypes = {
  offer: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    companyName: PropTypes.string,
    field: PropTypes.string.isRequired,
    location: PropTypes.string.isRequired,
    durationWeeks: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleStatus: PropTypes.func.isRequired,
}
