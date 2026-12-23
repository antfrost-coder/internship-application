// src/components/ApplicationRow.jsx
import PropTypes from 'prop-types'

export default function ApplicationRow({
  application,
  onDelete,
  onUpdateStatus,
}) {
  return (
    <li style={{ marginBottom: '0.5rem' }}>
      <strong>{application.studentName || 'Unknown student'}</strong> -{' '}
      {application.offerTitle || 'Unknown offer'} (
      {application.companyName || 'Unknown company'})
      {application.message && <span> - &quot;{application.message}&quot;</span>}{' '}
      <select
        value={application.status}
        onChange={(e) => onUpdateStatus(application._id, e.target.value)}
        aria-label="Application status"
      >
        <option value="pending">pending</option>
        <option value="accepted">accepted</option>
        <option value="rejected">rejected</option>
      </select>{' '}
      <button onClick={() => onDelete(application._id)}>Withdraw</button>
    </li>
  )
}

ApplicationRow.propTypes = {
  application: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    studentName: PropTypes.string,
    offerTitle: PropTypes.string,
    companyName: PropTypes.string,
    message: PropTypes.string,
    status: PropTypes.string.isRequired,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onUpdateStatus: PropTypes.func.isRequired,
}
