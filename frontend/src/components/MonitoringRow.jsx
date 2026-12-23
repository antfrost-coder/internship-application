// src/components/MonitoringRow.jsx
import PropTypes from 'prop-types'

export default function MonitoringRow({ entry }) {
  return (
    <li style={{ marginBottom: '0.5rem' }}>
      <strong>{entry.studentName}</strong> ({entry.program}) -{' '}
      <span>[{entry.internshipStatus}]</span> - {entry.applications}{' '}
      application(s)
      {entry.internship && (
        <span>
          {' '}
          - Placed at <strong>{entry.internship.companyName}</strong> (
          {entry.internship.offerTitle})
        </span>
      )}
    </li>
  )
}

MonitoringRow.propTypes = {
  entry: PropTypes.shape({
    studentId: PropTypes.string.isRequired,
    studentName: PropTypes.string.isRequired,
    program: PropTypes.string.isRequired,
    internshipStatus: PropTypes.string.isRequired,
    applications: PropTypes.number.isRequired,
    internship: PropTypes.shape({
      offerTitle: PropTypes.string,
      companyName: PropTypes.string,
    }),
  }).isRequired,
}
