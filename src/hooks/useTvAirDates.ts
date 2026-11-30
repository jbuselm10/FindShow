import { useEffect, useMemo, useState } from 'react'
import { fetchTvAirDates } from '../api/client'
import type { TvAirDates } from '../types'

export function useTvAirDates(ids: number[]) {
  const tvIds = useMemo(() => {
    const unique: number[] = []
    const seen = new Set<number>()
    for (const id of ids) {
      if (!Number.isFinite(id) || id <= 0 || seen.has(id)) continue
      seen.add(id)
      unique.push(id)
    }
    return unique
  }, [ids.join(',')])

  const [airDates, setAirDates] = useState<Record<number, TvAirDates>>({})
  const [airDatesLoading, setAirDatesLoading] = useState(false)

  useEffect(() => {
    if (tvIds.length === 0) {
      setAirDates({})
      setAirDatesLoading(false)
      return
    }

    let cancelled = false
    setAirDatesLoading(true)
    void fetchTvAirDates(tvIds)
      .then((next) => {
        if (!cancelled) setAirDates(next)
      })
      .catch(() => {
        if (!cancelled) setAirDates({})
      })
      .finally(() => {
        if (!cancelled) setAirDatesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [tvIds])

  return { airDates, airDatesLoading }
}