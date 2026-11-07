import { useEffect, useEffectEvent, useRef } from 'react'

/**
 * Calls `onVisible` as this marker scrolls near the viewport. Give it a new `key` after each load,
 * so a marker that's still in view after a short batch fires again.
 */
export function LoadMoreTrigger({ onVisible }: { onVisible: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const handleVisible = useEffectEvent(onVisible)

  useEffect(() => {
    const marker = ref.current

    if (!marker) {
      return
    }

    // Start loading a little before the end, so scrolling rarely has to wait.
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && handleVisible(), { rootMargin: '400px' })
    observer.observe(marker)

    return () => observer.disconnect()
  }, [])

  return <div ref={ref} aria-hidden className="h-px" />
}
