import { useEffect, useRef, useState } from 'react'

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Fast at first, settling at the end: the same feel as the app's --ease-snappy curve.
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

/**
 * A number that counts up to `target`, for figures arriving on screen (dashboard stats). Starts after
 * `delay` ms so it can wait for its card's entrance; later changes count from the shown value to the
 * new one. Only the text changes, so it stays smooth on slow machines. With reduced motion, or for 0,
 * it shows `target` straight away.
 */
export function useCountUp(target: number, delay = 0, duration = 700): number {
  const animate = target !== 0 && !prefersReducedMotion()
  const [shown, setShown] = useState(animate ? 0 : target)
  const shownRef = useRef(shown)

  useEffect(() => {
    if (!animate) {
      return
    }

    const from = shownRef.current
    const start = performance.now() + delay
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration))
      const value = from + (target - from) * easeOutCubic(progress)

      shownRef.current = value
      setShown(value)

      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [animate, target, delay, duration])

  return animate ? Math.round(shown) : target
}
