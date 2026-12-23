// src/hooks/useApplications.js
import { useCallback, useEffect, useState } from 'react'

export default function useApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchApplications = useCallback(async () => {
    const res = await fetch('/api/applications')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  }, [])

  const reload = useCallback(async () => {
    try {
      setError('')
      setLoading(true)
      const data = await fetchApplications()
      setApplications(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [fetchApplications])

  useEffect(() => {
    let active = true
    fetchApplications()
      .then((data) => {
        if (active) setApplications(data)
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
  }, [fetchApplications])

  async function deleteApplication(id) {
    setError('')
    const res = await fetch(`/api/applications/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setApplications((prev) => prev.filter((a) => a._id !== id))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || data.message || `Delete failed (HTTP ${res.status})`)
    }
  }

  async function updateApplicationStatus(id, status) {
    setError('')
    const res = await fetch(`/api/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      const updated = await res.json()
      setApplications((prev) => prev.map((a) => (a._id === id ? updated : a)))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || data.message || `Update failed (HTTP ${res.status})`)
    }
  }

  return {
    applications,
    loading,
    error,
    reload,
    deleteApplication,
    updateApplicationStatus,
  }
}
