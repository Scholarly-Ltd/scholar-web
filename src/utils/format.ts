// Same formats as the MVC app: "05 Oct 2026" and "Rs. 12,500".
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
const calendarDateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
const clockFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' })
const amountFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return '—'
  }

  // A date-only value ("2026-10-05") parses as UTC midnight; format it in UTC so it doesn't shift a day.
  return (DATE_ONLY.test(value) ? calendarDateFormat : dateFormat).format(new Date(value))
}

const HAS_OFFSET = /(Z|[+-]\d{2}:\d{2})$/

/**
 * The day an API timestamp (e.g. a record's CreatedAt) falls on, in the user's time zone:
 * "13 Oct 2026". The API stores UTC but sends it without an offset, which the browser would
 * otherwise read as local time.
 */
export function formatTimestampDate(value: string | null | undefined): string {
  if (!value) {
    return '—'
  }

  return dateFormat.format(new Date(HAS_OFFSET.test(value) ? value : `${value}Z`))
}

/**
 * A clock face: "Fri 3:12 AM", in the user's time zone.
 */
export function formatClock(time: Date): string {
  return clockFormat.format(time)
}

export function formatMoney(value: number | null | undefined): string {
  return `Rs. ${amountFormat.format(value ?? 0)}`
}

export function formatList(values: readonly string[] | null | undefined): string {
  return values?.length ? values.join(', ') : '—'
}

/**
 * A name as a readable URL segment: "1st Year" -> "1st-year".
 */
export function toSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * A name's first word, for a short badge: "1st Year" -> "1st".
 */
export function firstWord(name: string): string {
  return name.trim().split(/\s+/)[0] ?? ''
}

/**
 * Up to two initials for an avatar: "Super Admin" -> "SA".
 */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}
