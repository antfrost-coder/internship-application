/**
 * Builds the /api/metrics payload (DEVOPS-12, adapted in SCRUM-43).
 * System stats + a status label from formatStatus (DEVOPS-8). The platform
 * counts come from the database and are passed in by the controller.
 */
import { formatStatus } from './status.js'

/** `uptimeSec` and `now` are parameters so unit tests can control them. */
export function getMetrics (uptimeSec = process.uptime(), now = new Date(), platform = {}) {
  return {
    status: formatStatus(uptimeSec),
    uptimeSeconds: Math.round(uptimeSec),
    memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    node: process.version,
    timestamp: now.toISOString(),
    platform
  }
}

/** { open: 2, closed: 1 } from [{ _id: 'open', count: 2 }, { _id: 'closed', count: 1 }]. */
export function countsByValue (groups, values) {
  return Object.fromEntries(values.map(value => [value, groups.find(g => g._id === value)?.count ?? 0]))
}
