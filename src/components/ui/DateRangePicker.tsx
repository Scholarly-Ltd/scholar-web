import { Popover } from '@base-ui/react/popover'
import { clsx } from 'clsx'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useState } from 'react'
import { type ClassNames, DayPicker } from 'react-day-picker'
import { A11Y_LABELS } from '@/constants/labels'
import { fromDateInputValue, toInputValue } from '@/utils/dates'
import { formatDate } from '@/utils/format'
import { Button } from './Button'
import { BUTTON_SIZES, BUTTON_VARIANTS } from './variants'

/**
 * A period of whole days, both ends included, as YYYY-MM-DD in the user's time zone.
 */
export interface DateRange {
  from: string
  to: string
}

interface DateRangePickerProps {
  value: DateRange | null
  onChange: (range: DateRange | null) => void
  placeholder?: string
}

const navButtonClasses =
  'pointer-events-auto flex size-8 items-center justify-center rounded-lg text-gray-500 outline-none hover:bg-gray-100 hover:text-gray-900 ' +
  'focus-visible:ring-2 focus-visible:ring-brand-500 aria-disabled:cursor-not-allowed aria-disabled:opacity-30 aria-disabled:hover:bg-transparent'

const calendarClasses: Partial<ClassNames> = {
  months: 'relative flex justify-center gap-8',
  nav: 'pointer-events-none absolute inset-x-0 top-0 flex justify-between',
  button_previous: navButtonClasses,
  button_next: navButtonClasses,
  month_caption: 'flex h-8 items-center justify-center text-sm font-semibold text-gray-900',
  month_grid: 'mt-2 border-separate border-spacing-x-0 border-spacing-y-1 text-gray-700',
  weekday: 'size-9 text-xs font-medium text-gray-400',
  day: 'p-0 text-center text-sm',
  day_button:
    'size-9 cursor-pointer rounded-lg tabular-nums outline-none transition-colors hover:bg-brand-100 hover:text-brand-700 ' +
    'focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-inherit',
  today: 'font-bold text-brand-600',
  disabled: 'text-gray-300',
  range_start: 'rounded-l-lg bg-brand-50 [&>button]:bg-brand-600 [&>button]:font-semibold [&>button]:text-white',
  range_middle: 'bg-brand-50 text-brand-700',
  range_end: 'rounded-r-lg bg-brand-50 [&>button]:bg-brand-600 [&>button]:font-semibold [&>button]:text-white',
}

/**
 * A button that opens a calendar for picking a start and an end date, with common periods one click
 * away. Days after today can't be picked.
 */
export function DateRangePicker({ value, onChange, placeholder = 'Select dates' }: DateRangePickerProps) {
  const [open, setOpen] = useState(false)

  const choose = (range: DateRange | null) => {
    onChange(range)
    setOpen(false)
  }

  return (
    <div className="flex items-center gap-1">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          className={clsx(
            'flex h-11 cursor-pointer items-center gap-2 rounded-lg border bg-white px-3.5 text-sm font-medium transition-colors outline-none',
            'hover:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-100 data-popup-open:border-brand-500 data-popup-open:ring-4 data-popup-open:ring-brand-100',
            value ? 'border-brand-500 text-gray-900' : 'border-gray-300 text-gray-600',
          )}
        >
          <CalendarDays aria-hidden className="size-4 text-brand-600" />
          {value ? formatRange(value) : placeholder}
          <ChevronDown aria-hidden className="size-4 text-gray-400" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="end" collisionPadding={8} className="z-50 outline-none">
            <Popover.Popup
              aria-label="Choose a date range"
              className={clsx(
                'max-h-[var(--available-height)] max-w-[var(--available-width)] origin-[var(--transform-origin)] overflow-auto outline-none',
                'rounded-xl border border-gray-200 bg-white shadow-xl',
                'transition-[scale,opacity] duration-200 ease-snappy data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-ending-style:ease-exit',
                'data-starting-style:scale-95 data-starting-style:opacity-0',
              )}
            >
              <RangeCalendar value={value} onChoose={choose} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {value && (
        <Button
          variant={BUTTON_VARIANTS.ghost}
          size={BUTTON_SIZES.icon}
          aria-label={A11Y_LABELS.clearSelection}
          onClick={() => onChange(null)}
        >
          <X aria-hidden className="size-4" />
        </Button>
      )}
    </div>
  )
}

/**
 * The popup's content. It mounts on each opening, so a choice that wasn't applied is forgotten.
 */
function RangeCalendar({ value, onChoose }: { value: DateRange | null; onChoose: (range: DateRange | null) => void }) {
  const [start, setStart] = useState(value?.from)
  const [end, setEnd] = useState(value?.to)
  const [today] = useState(() => new Date())
  // Two months side by side need about 700px; phones get one.
  const [months] = useState(() => (window.matchMedia('(min-width: 768px)').matches ? 2 : 1))

  // The first click starts a range and the second ends it, in either order; a third starts over.
  const pick = (day: string) => {
    if (start === undefined || end !== undefined) {
      setStart(day)
      setEnd(undefined)
    } else {
      setStart(day < start ? day : start)
      setEnd(day < start ? start : day)
    }
  }

  // Only a start picked yet: that one day.
  const range = start === undefined ? null : { from: start, to: end ?? start }

  return (
    <div className="flex flex-col md:flex-row">
      <div
        role="group"
        aria-label="Common periods"
        className="flex flex-wrap gap-1 border-b border-gray-100 p-3 md:w-36 md:flex-col md:flex-nowrap md:border-r md:border-b-0"
      >
        {commonPeriods(today).map(({ label, period }) => {
          const chosen = range?.from === period.from && range.to === period.to

          return (
            <button
              key={label}
              type="button"
              aria-pressed={chosen}
              onClick={() => onChoose(period)}
              className={clsx(
                'cursor-pointer rounded-lg px-3 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                chosen ? 'bg-brand-50 font-medium text-brand-700' : 'text-gray-600 hover:bg-gray-100',
              )}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div>
        <div className="p-4">
          <DayPicker
            mode="range"
            selected={range ? { from: fromDateInputValue(range.from), to: fromDateInputValue(range.to) } : undefined}
            onSelect={(_, day) => pick(toInputValue(day))}
            numberOfMonths={months}
            defaultMonth={fromDateInputValue(range?.to ?? toInputValue(today))}
            endMonth={today}
            disabled={{ after: today }}
            weekStartsOn={1}
            classNames={calendarClasses}
            components={{ Chevron: CalendarChevron }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-3">
          <p aria-live="polite" className="text-sm text-gray-600">
            {range === null ? 'Select a start date' : end === undefined ? `${formatDate(start)} – select an end date` : formatRange(range)}
          </p>
          <div className="ml-auto flex gap-2">
            <Button variant={BUTTON_VARIANTS.secondary} size={BUTTON_SIZES.sm} onClick={() => onChoose(null)}>
              Clear
            </Button>
            <Button size={BUTTON_SIZES.sm} disabled={range === null} onClick={() => onChoose(range)}>
              Apply
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CalendarChevron({ orientation }: { orientation?: 'left' | 'right' | 'up' | 'down' }) {
  const Icon = orientation === 'left' ? ChevronLeft : ChevronRight
  return <Icon aria-hidden className="size-4" />
}

function formatRange({ from, to }: DateRange): string {
  return from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`
}

function commonPeriods(today: Date): Array<{ label: string; period: DateRange }> {
  const year = today.getFullYear()
  const month = today.getMonth()
  const day = today.getDate()
  const period = (from: Date, to = today): DateRange => ({ from: toInputValue(from), to: toInputValue(to) })

  return [
    { label: 'Today', period: period(today) },
    { label: 'Last 7 days', period: period(new Date(year, month, day - 6)) },
    { label: 'Last 30 days', period: period(new Date(year, month, day - 29)) },
    { label: 'This month', period: period(new Date(year, month, 1)) },
    { label: 'Last month', period: period(new Date(year, month - 1, 1), new Date(year, month, 0)) },
    { label: 'This year', period: period(new Date(year, 0, 1)) },
  ]
}
