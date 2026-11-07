/**
 * Today as an <input type="date"> value (YYYY-MM-DD), in the user's time zone.
 */
export function todayInputValue(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${now.getFullYear()}-${month}-${day}`
}

/**
 * An API date or date-time as an <input type="date"> value; '' when there is none.
 */
export function toDateInputValue(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : ''
}

/**
 * An <input type="date"> value for an API DateTime field (midnight, no time zone), or null.
 */
export function toApiDateTime(value: string): string | null {
  return value ? `${value}T00:00:00` : null
}
