/**
 * Up to `count` of the items, chosen at random and each at most once (a Fisher-Yates shuffle).
 */
export function pickRandom<T>(items: readonly T[], count: number): T[] {
  const pool = [...items]

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    // Both indexes are within the pool (0 ≤ j ≤ i < length).
    const swapped = pool[i]!
    pool[i] = pool[j]!
    pool[j] = swapped
  }

  return pool.slice(0, Math.max(0, count))
}
