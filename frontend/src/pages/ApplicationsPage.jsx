// src/pages/ApplicationsPage.jsx
import useApplications from '../hooks/useApplications'
import useStudents from '../hooks/useStudents'
import useOffers from '../hooks/useOffers'
import ApplicationRow from '../components/ApplicationRow'
import ApplicationForm from '../components/ApplicationForm'

export default function ApplicationsPage() {
  const {
    applications,
    loading,
    error,
    reload,
    deleteApplication,
    updateApplicationStatus,
  } = useApplications()
  const { students } = useStudents()
  const { offers } = useOffers()

  if (loading) return <p>Loading applications...</p>

  return (
    <div>
      <h2>Applications</h2>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <ApplicationForm
        students={students}
        offers={offers}
        onCreated={reload}
      />
      <button onClick={reload}>Refresh</button>
      {applications.length === 0 ? (
        <p>No applications yet. Submit one above!</p>
      ) : (
        <ul>
          {applications.map((a) => (
            <ApplicationRow
              key={a._id}
              application={a}
              onDelete={deleteApplication}
              onUpdateStatus={updateApplicationStatus}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
