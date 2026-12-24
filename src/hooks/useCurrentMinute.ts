import { useEffect, useState } from 'react'

const MINUTE = 60_000

const sameMinute = (a: Date, b: Date) => Math.floor(a.getTime() / MINUTE) === Math.floor(b.getTime() / MINUTE)

/**
 * The current time, for a clock that shows minutes. It checks every second, so it is right straight
 * after the computer wakes, but re-renders only when the minute changes.
 */
export function useCurrentMinute(): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      const current = new Date()
      setNow((shown) => (sameMinute(shown, current) ? shown : current))
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return now
}
