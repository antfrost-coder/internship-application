// src/hooks/useMonitoring.js
import { useCallback, useEffect, useState } from 'react'

export default function useMonitoring() {
  const [studentStatuses, setStudentStatuses] = useState([])
  const [metrics, setMetrics] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchMonitoring = useCallback(async (status) => {
    const query = status ? `?status=${encodeURIComponent(status)}` : ''
    const [studentsRes, metricsRes] = await Promise.all([
      fetch(`/api/monitoring/students${query}`),
      fetch('/api/metrics'),
    ])
    if (!studentsRes.ok) {
      throw new Error(`Monitoring HTTP ${studentsRes.status}`)
    }
    if (!metricsRes.ok) {
      throw new Error(`Metrics HTTP ${metricsRes.status}`)
    }
    const [studentsData, metricsData] = await Promise.all([
      studentsRes.json(),
      metricsRes.json(),
    ])
    return { studentsData, metricsData }
  }, [])

  const reload = useCallback(async () => {
    try {
      setError('')
      setLoading(true)
      const { studentsData, metricsData } = await fetchMonitoring(statusFilter)
      setStudentStatuses(studentsData)
      setMetrics(metricsData)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [fetchMonitoring, statusFilter])

  useEffect(() => {
    let active = true
    fetchMonitoring(statusFilter)
      .then(({ studentsData, metricsData }) => {
        if (active) {
          setStudentStatuses(studentsData)
          setMetrics(metricsData)
          setError('')
        }
      })
      .catch((e) => {
        if (active) setError(e.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchMonitoring, statusFilter])

  return {
    studentStatuses,
    metrics,
    statusFilter,
    setStatusFilter,
    loading,
    error,
    reload,
  }
}
