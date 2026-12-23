import { useState } from 'react'

/** Runs an API call for a button or a form: keeps the error message and blocks double clicks. */
export default function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (e) {
      setError(e.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  return { run, busy, error }
}
