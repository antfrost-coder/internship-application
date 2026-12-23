// src/hooks/useCompanies.js
import { useCallback, useEffect, useState } from 'react'

export default function useCompanies() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCompanies = useCallback(async () => {
    const res = await fetch('/api/companies')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  }, [])

  const reload = useCallback(async () => {
    try {
      setError('')
      setLoading(true)
      const data = await fetchCompanies()
      setCompanies(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [fetchCompanies])

  useEffect(() => {
    let active = true
    fetchCompanies()
      .then((data) => {
        if (active) setCompanies(data)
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
  }, [fetchCompanies])

  async function deleteCompany(id) {
    setError('')
    const res = await fetch(`/api/companies/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setCompanies((prev) => prev.filter((c) => c._id !== id))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || data.message || `Delete failed (HTTP ${res.status})`)
    }
  }

  async function updateCompanyCity(id, city) {
    setError('')
    const res = await fetch(`/api/companies/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city }),
    })
    if (res.ok) {
      const updated = await res.json()
      setCompanies((prev) => prev.map((c) => (c._id === id ? updated : c)))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || data.message || `Update failed (HTTP ${res.status})`)
    }
  }

  return {
    companies,
    loading,
    error,
    reload,
    deleteCompany,
    updateCompanyCity,
  }
}
