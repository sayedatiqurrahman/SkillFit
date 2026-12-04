import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function useFetch(path, { skip = false } = {}) {
  const [state, setState] = useState({ data: null, loading: !skip, error: null })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (skip || !path) {
      setState({ data: null, loading: false, error: null })
      return undefined
    }
    let cancelled = false
    setState((s) => ({ ...s, loading: true, error: null }))
    api(path)
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null })
      })
      .catch((err) => {
        if (!cancelled) setState({ data: null, loading: false, error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [path, skip, tick])

  const reload = useCallback(() => setTick((n) => n + 1), [])
  return { ...state, reload }
}