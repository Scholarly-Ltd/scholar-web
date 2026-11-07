import { clsx } from 'clsx'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

interface MonogramCardProps {
  title: string
  // The small label above the title: "Examination Board", "Grade Level".
  eyebrow: string
  // What following the link does: "Explore Grades".
  actionLabel: string
  to: string
  // The badge text, at most a short word: "P" or "9th". Defaults to the title's first letter.
  monogram?: string
}

/**
 * A step in a pick-one flow (board → grade → subject): a monogram badge, the item's name and a
 * call to action. The whole card is the link.
 */
export function MonogramCard({ title, eyebrow, actionLabel, to, monogram }: MonogramCardProps) {
  // A given monogram is shown as written ("9th"); the default initial is capitalised.
  const mark = monogram?.trim() || title.trim().charAt(0).toUpperCase() || '?'
  const isLetter = mark.length === 1

  return (
    <Link
      to={to}
      className={clsx(
        'group relative flex min-h-56 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm',
        'transition duration-200 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-600/10',
        'focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
      )}
    >
      {/* The monogram again, oversized and faint, bleeding off the bottom-right corner like a watermark. */}
      <span
        aria-hidden
        className={clsx(
          'pointer-events-none absolute leading-none font-bold text-gray-100 transition-colors duration-200 select-none group-hover:text-brand-100',
          isLetter ? '-right-2 -bottom-8 text-[9rem]' : '-right-3 -bottom-6 text-[7rem]',
        )}
      >
        {mark}
      </span>

      <div className="relative flex flex-1 flex-col p-5">
        <span
          aria-hidden
          className={clsx(
            'inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-600 font-bold text-white shadow-sm',
            // Smaller type as the mark grows, so "10th" still fits the badge.
            mark.length <= 2 ? 'text-xl' : mark.length === 3 ? 'text-base' : 'text-sm',
          )}
        >
          {mark}
        </span>

        <div className="mt-6">
          <p className="text-[11px] font-bold tracking-widest text-brand-600 uppercase">{eyebrow}</p>
          <h2 className="mt-1 line-clamp-2 text-2xl leading-tight font-bold text-gray-900 group-hover:text-brand-700">{title}</h2>
        </div>

        <div className="mt-auto flex items-center justify-between pt-8">
          <span className="text-sm font-semibold text-brand-700">{actionLabel}</span>
          <span
            aria-hidden
            className="inline-flex size-9 items-center justify-center rounded-full border border-gray-200 text-brand-600 transition duration-200 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white"
          >
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/**
 * The card's shape while its list loads.
 */
export function MonogramCardSkeleton() {
  return (
    <div aria-hidden className="flex min-h-56 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="size-14 animate-pulse rounded-2xl bg-gray-100" />
      <div className="mt-6 h-3 w-28 animate-pulse rounded bg-gray-100" />
      <div className="mt-2 h-7 w-2/3 animate-pulse rounded bg-gray-100" />
      <div className="mt-auto flex items-center justify-between pt-8">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-100" />
        <div className="size-9 animate-pulse rounded-full bg-gray-100" />
      </div>
    </div>
  )
}
