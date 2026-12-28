import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

/**
 * Loads `path` from the API and reloads it when it changes.
 * const { data, error, loading, reload } = useData('/offers')
 */
export default function useData(path) {
  const [state, setState] = useState({ data: null, error: '' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    api
      .get(path)
      .then((data) => active && setState({ data, error: '' }))
      .catch((e) => active && setState({ data: null, error: e.message }))
    return () => {
      active = false
    }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, loading: state.data === null && !state.error, reload }
}
