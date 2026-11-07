/**
 * Last year's, this year's and next year's academic sessions, e.g. "2025-26", "2026-27", "2027-28".
 */
export function academicSessions(today = new Date()): [previous: string, current: string, next: string] {
  const year = today.getFullYear()
  const session = (start: number) => `${start}-${String((start + 1) % 100).padStart(2, '0')}`

  return [session(year - 1), session(year), session(year + 1)]
}
