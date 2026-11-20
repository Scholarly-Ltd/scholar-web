import { clsx } from 'clsx'
import { Building2, CalendarDays, Clock, Printer, Star, Trash2 } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { formatDate, formatTimestampDate } from '@/utils/format'
import type { PaperListItem } from '../types/paper.types'
import { paths } from '@/routes/paths'

const DEFAULT_TYPE = 'Question Paper'

const overlayButtonClasses =
  'glass-pill inline-flex size-12 items-center justify-center rounded-full text-slate-200 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/20'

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
      className="glass-panel group relative flex flex-col overflow-hidden rounded-2xl"
    >
      {/* On hover (or when tabbing into the card) the card dims and blurs behind its two actions. */}
      <div
        className={clsx(
          'pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-3 rounded-2xl bg-[#090a0f]/75 opacity-0 backdrop-blur-2xl',
          'transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100',
          'focus-within:pointer-events-auto focus-within:opacity-100',
        )}
      >
        <Link
          to={previewPath}
          aria-label={`Preview ${paper.title}`}
          title="Open preview"
          className={clsx(overlayButtonClasses, 'hover:border-white/25 hover:bg-white/10 hover:text-white')}
        >
          <Printer aria-hidden className="size-5" />
        </Link>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${paper.title}`}
          title="Delete paper"
          className={clsx(overlayButtonClasses, 'text-rose-300 hover:border-rose-300/30 hover:bg-rose-400/10 hover:text-rose-200')}
        >
          <Trash2 aria-hidden className="size-5" />
        </button>
      </div>

      <div className="flex-1 p-5">
        <span className="glass-pill inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider text-slate-200 uppercase">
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
      <dl className="glass-pill grid grid-cols-2 divide-x divide-white/10 rounded-none border-x-0 border-b-0 border-t border-dashed border-white/15 text-center">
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
    <div aria-hidden className="glass-panel flex flex-col overflow-hidden rounded-2xl">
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
