// src/hooks/useStudents.js
import { useCallback, useEffect, useState } from 'react'

export default function useStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStudents = useCallback(async () => {
    const res = await fetch('/api/students')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  }, [])

  const reload = useCallback(async () => {
    try {
      setError('')
      setLoading(true)
      const data = await fetchStudents()
      setStudents(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [fetchStudents])

  useEffect(() => {
    let active = true
    fetchStudents()
      .then((data) => {
        if (active) setStudents(data)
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
  }, [fetchStudents])

  async function deleteStudent(id) {
    setError('')
    const res = await fetch(`/api/students/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setStudents((prev) => prev.filter((s) => s._id !== id))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || data.message || `Delete failed (HTTP ${res.status})`)
    }
  }

  async function updateStudentProgram(id, program) {
    setError('')
    const res = await fetch(`/api/students/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ program }),
    })
    if (res.ok) {
      const updated = await res.json()
      setStudents((prev) => prev.map((s) => (s._id === id ? updated : s)))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || data.message || `Update failed (HTTP ${res.status})`)
    }
  }

  return {
    students,
    loading,
    error,
    reload,
    deleteStudent,
    updateStudentProgram,
  }
}
