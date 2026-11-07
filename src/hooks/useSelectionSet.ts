import { useCallback, useMemo, useState } from 'react'

/**
 * A set of selected ids (ticked topics, picked questions), with stable helpers to change it.
 * The set is replaced on every change, never mutated, so React and memos see the update.
 */
export function useSelectionSet<T>(initial: Iterable<T> = []) {
  const [selected, setSelected] = useState<ReadonlySet<T>>(() => new Set(initial))

  // Selects or clears several at once: one item, a group or all of them.
  const setSelectedMany = useCallback(
    (ids: Iterable<T>, select: boolean) =>
      setSelected((current) => {
        const next = new Set(current)
        for (const id of ids) {
          if (select) {
            next.add(id)
          } else {
            next.delete(id)
          }
        }
        return next
      }),
    [],
  )

  const replace = useCallback((ids: Iterable<T>) => setSelected(new Set(ids)), [])
  const clear = useCallback(() => setSelected(new Set()), [])

  return useMemo(() => ({ selected, setSelectedMany, replace, clear }), [selected, setSelectedMany, replace, clear])
}
