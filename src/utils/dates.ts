/**
 * A date as an <input type="date"> value (YYYY-MM-DD), in the user's time zone.
 */
export function toInputValue(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${date.getFullYear()}-${month}-${day}`
}

/**
 * Today as an <input type="date"> value (YYYY-MM-DD), in the user's time zone.
 */
export function todayInputValue(): string {
  return toInputValue(new Date())
}

/**
 * The start of an <input type="date"> value's day, in the user's time zone. `addDays` moves it:
 * 1 gives the end of that day.
 */
export function fromDateInputValue(value: string, addDays = 0): Date {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number)

  return new Date(year, month - 1, day + addDays)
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

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night'

/**
 * Which part of the day a time falls in, by the user's clock: night runs from 9 PM to 5 AM.
 */
export function dayPart(time: Date): DayPart {
  const hour = time.getHours()

  if (hour < 5 || hour >= 21) {
    return 'night'
  }

  if (hour < 12) {
    return 'morning'
  }

  return hour < 17 ? 'afternoon' : 'evening'
}
