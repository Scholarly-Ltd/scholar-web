import { clsx } from 'clsx'
import { ArrowRight, Building2, CalendarDays, Clock, Printer, Star, Trash2 } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { formatDate, formatTimestampDate } from '@/utils/format'
import type { PaperListItem } from '../types/paper.types'
import { paths } from '@/routes/paths'

const DEFAULT_TYPE = 'Question Paper'

const overlayButtonClasses =
  'inline-flex size-12 items-center justify-center rounded-full bg-white text-gray-600 shadow-md ring-1 ring-gray-200 transition focus:outline-none focus-visible:ring-4'

interface PaperCardProps {
  paper: PaperListItem
  onDelete: () => void
  showInstitute: boolean
}

export function PaperCard({ paper, onDelete, showInstitute }: PaperCardProps) {
  const titleId = useId()
  const type = paper.type?.trim() || DEFAULT_TYPE
  const previewPath = paths.paperPreview(paper.id!)

  return (
    <article
      aria-labelledby={titleId}
      className={clsx(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm',
        'transition duration-200 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-600/10',
        'motion-reduce:transition-none motion-reduce:hover:translate-y-0',
      )}
    >
      {/* On hover (or when tabbing into the card) the card dims and blurs behind its two actions. */}
      <div
        className={clsx(
          'pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-3 rounded-2xl bg-white/40 opacity-0 backdrop-blur-sm',
          'transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100',
          'focus-within:pointer-events-auto focus-within:opacity-100',
        )}
      >
        <Link
          to={previewPath}
          aria-label={`Preview ${paper.title}`}
          title="Open preview"
          className={clsx(overlayButtonClasses, 'hover:bg-brand-600 hover:text-white hover:ring-brand-600 focus-visible:ring-brand-100')}
        >
          <Printer aria-hidden className="size-5" />
        </Link>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${paper.title}`}
          title="Delete paper"
          className={clsx(overlayButtonClasses, 'hover:bg-rose-600 hover:text-white hover:ring-rose-600 focus-visible:ring-rose-100')}
        >
          <Trash2 aria-hidden className="size-5" />
        </button>
      </div>

      <div className="flex-1 p-5">
        <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-brand-700 uppercase">
          {type}
        </span>

        <h3 id={titleId} className="mt-3 line-clamp-2 text-lg leading-snug font-semibold text-gray-900 group-hover:text-brand-700">
          {paper.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden className="size-4 text-gray-400" />
            {formatDate(paper.date)}
          </span>
          {showInstitute && paper.instituteName && (
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Building2 aria-hidden className="size-4 shrink-0 text-gray-400" />
              <span className="truncate">{paper.instituteName}</span>
            </span>
          )}
        </div>
      </div>

      {/* The paper's headline numbers. */}
      <dl className="grid grid-cols-2 divide-x divide-gray-100 border-t border-dashed border-gray-200 bg-gray-50/70 text-center">
        <div className="px-2 py-3">
          <dt className="flex items-center justify-center gap-1 text-[10px] font-medium tracking-wide text-gray-400 uppercase">
            <Star aria-hidden className="size-3.5" />
            Marks
          </dt>
          <dd className="mt-1 text-xl leading-none font-bold text-brand-700 tabular-nums">{paper.totalMarks ?? 0}</dd>
        </div>
        <div className="px-2 py-3">
          <dt className="flex items-center justify-center gap-1 text-[10px] font-medium tracking-wide text-gray-400 uppercase">
            <Clock aria-hidden className="size-3.5" />
            Time
          </dt>
          <dd className="mt-1 text-xl leading-none font-bold text-gray-900 tabular-nums">
            {paper.durationMinutes ?? 0}
            <span className="text-xs font-medium text-gray-400"> min</span>
          </dd>
        </div>
      </dl>

      <footer className="flex items-center justify-between gap-3 border-t border-gray-100 px-5 py-3">
        <Link to={previewPath} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
          <ArrowRight aria-hidden className="size-4" />
          Quick Open
        </Link>
        <span className="text-xs text-gray-400" title="Saved on">
          {formatTimestampDate(paper.createdAt)}
        </span>
      </footer>
    </article>
  )
}

/**
 * The card's shape while the list loads.
 */
export function PaperCardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="space-y-3 p-5">
        <div className="h-5 w-24 animate-pulse rounded-full bg-gray-100" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="h-16 animate-pulse border-t border-dashed border-gray-200 bg-gray-50/70" />
      <div className="flex justify-between border-t border-gray-100 px-5 py-3">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-16 animate-pulse rounded bg-gray-100" />
      </div>
    </div>
  )
}
