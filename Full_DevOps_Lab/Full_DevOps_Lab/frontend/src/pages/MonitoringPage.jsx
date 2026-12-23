// src/pages/MonitoringPage.jsx
import useMonitoring from '../hooks/useMonitoring'
import MonitoringRow from '../components/MonitoringRow'

export default function MonitoringPage() {
  const {
    studentStatuses,
    metrics,
    statusFilter,
    setStatusFilter,
    loading,
    error,
    reload,
  } = useMonitoring()

  if (loading) return <p>Loading monitoring data...</p>

  return (
    <div>
      <h2>School Monitoring &amp; Platform Metrics</h2>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      <div style={{ marginBottom: '1rem' }}>
        <button onClick={reload}>Refresh</button>{' '}
        <label>
          Filter by status:{' '}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="searching">searching</option>
            <option value="applying">applying</option>
            <option value="placed">placed</option>
          </select>
        </label>
      </div>

      {metrics && (
        <section style={{ marginBottom: '1.5rem' }}>
          <h3>Platform Metrics</h3>
          <ul>
            <li>
              System: <strong>{metrics.status}</strong> (uptime:{' '}
              {metrics.uptimeSeconds}s, memory: {metrics.memoryMB} MB, Node{' '}
              {metrics.node})
            </li>
            <li>
              Students: <strong>{metrics.platform?.students ?? 0}</strong> (
              {metrics.platform?.studentsWithoutInternship ?? 0} searching)
            </li>
            <li>
              Companies: <strong>{metrics.platform?.companies ?? 0}</strong>
            </li>
            <li>
              Offers: open {metrics.platform?.offers?.open ?? 0} / closed{' '}
              {metrics.platform?.offers?.closed ?? 0}
            </li>
            <li>
              Applications: pending {metrics.platform?.applications?.pending ?? 0}{' '}
              / accepted {metrics.platform?.applications?.accepted ?? 0} /
              rejected {metrics.platform?.applications?.rejected ?? 0}
            </li>
          </ul>
        </section>
      )}

      <section>
        <h3>Student Internship Statuses</h3>
        {studentStatuses.length === 0 ? (
          <p>No students match this filter.</p>
        ) : (
          <ul>
            {studentStatuses.map((entry) => (
              <MonitoringRow key={entry.studentId} entry={entry} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
