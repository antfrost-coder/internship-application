// src/hooks/useOffers.js
import { useCallback, useEffect, useState } from 'react'

export default function useOffers() {
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchOffers = useCallback(async () => {
    const res = await fetch('/api/offers')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  }, [])

  const reload = useCallback(async () => {
    try {
      setError('')
      setLoading(true)
      const data = await fetchOffers()
      setOffers(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [fetchOffers])

  useEffect(() => {
    let active = true
    fetchOffers()
      .then((data) => {
        if (active) setOffers(data)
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
  }, [fetchOffers])

  async function deleteOffer(id) {
    setError('')
    const res = await fetch(`/api/offers/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setOffers((prev) => prev.filter((o) => o._id !== id))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || data.message || `Delete failed (HTTP ${res.status})`)
    }
  }

  async function toggleOfferStatus(id, currentStatus) {
    setError('')
    const nextStatus = currentStatus === 'open' ? 'closed' : 'open'
    const res = await fetch(`/api/offers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    })
    if (res.ok) {
      const updated = await res.json()
      setOffers((prev) => prev.map((o) => (o._id === id ? updated : o)))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || data.message || `Update failed (HTTP ${res.status})`)
    }
  }

  return {
    offers,
    loading,
    error,
    reload,
    deleteOffer,
    toggleOfferStatus,
  }
}
