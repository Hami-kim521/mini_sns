import { useCallback, useEffect, useState } from 'react'

// Supabase 조회용 공통 훅: 로딩/오류/다시 시도를 한곳에서 처리합니다.
export function useQuery(query, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let alive = true
    setState((s) => ({ ...s, error: null, loading: true }))
    query().then(({ data, error }) => {
      if (alive) setState({ data, error, loading: false })
    })
    return () => { alive = false }
  }, [...deps, tick]) // eslint-disable-line react-hooks/exhaustive-deps

  const reload = useCallback(() => setTick((n) => n + 1), [])
  return { ...state, reload }
}
