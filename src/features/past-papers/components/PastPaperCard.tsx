import { clsx } from 'clsx'
import { Building2, CalendarDays, Eye, FileText, Trash2 } from 'lucide-react'
import { useId } from 'react'
import { formatTimestampDate } from '@/utils/format'
import { safeUrl } from '@/utils/url'
import type { PastPaper } from '../types/past-paper.types'

const overlayButtonClasses =
  'inline-flex size-12 items-center justify-center rounded-full bg-white text-gray-600 shadow-md ring-1 ring-gray-200 transition focus:outline-none focus-visible:ring-4'

interface PastPaperCardProps {
  paper: PastPaper
  /**
   * Shows a delete button next to View; leave it out for people who may only view.
   */
  onDelete?: () => void
}

/**
 * One past paper, drawn like a document: a cover with the PDF mark, then its title, board and upload date.
 * Hovering (or tabbing into) the card shows View, which opens the PDF in a new tab.
 */
export function PastPaperCard({ paper, onDelete }: PastPaperCardProps) {
  const titleId = useId()
  const fileUrl = safeUrl(paper.fileUrl)

  return (
    <article
      aria-labelledby={titleId}
      className={clsx(
        'group relative flex min-h-80 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm',
        'transition duration-200 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-600/10',
        'motion-reduce:transition-none motion-reduce:hover:translate-y-0',
      )}
    >
      <div
        className={clsx(
          'pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-3 rounded-2xl bg-white/40 opacity-0 backdrop-blur-sm',
          'transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100',
          'focus-within:pointer-events-auto focus-within:opacity-100',
        )}
      >
        {fileUrl && (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${paper.title}`}
            title="View paper"
            className={clsx(overlayButtonClasses, 'hover:bg-brand-600 hover:text-white hover:ring-brand-600 focus-visible:ring-brand-100')}
          >
            <Eye aria-hidden className="size-5" />
          </a>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${paper.title}`}
            title="Delete paper"
            className={clsx(overlayButtonClasses, 'hover:bg-rose-600 hover:text-white hover:ring-rose-600 focus-visible:ring-rose-100')}
          >
            <Trash2 aria-hidden className="size-5" />
          </button>
        )}
      </div>

      {/* The cover: a page with a folded corner on a soft brand backdrop. */}
      <div
        aria-hidden
        className="relative flex h-44 items-center justify-center overflow-hidden border-b border-gray-100 bg-linear-to-br from-brand-50 via-white to-brand-100/60"
      >
        <div className="absolute -top-10 -right-10 size-32 rounded-full bg-brand-100/50" />
        <div className="absolute -bottom-12 -left-8 size-28 rounded-full bg-brand-100/40" />

        <div className="relative flex h-28 w-22 flex-col rounded-lg bg-white shadow-md ring-1 ring-gray-200 transition duration-200 group-hover:-rotate-2 group-hover:shadow-lg motion-reduce:transition-none motion-reduce:group-hover:rotate-0">
          <span className="absolute top-0 right-0 size-6 rounded-bl-lg bg-brand-100" />
          <FileText className="mx-auto mt-7 size-9 text-brand-600" />
          <span className="mx-auto mt-auto mb-3 rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
            PDF
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 id={titleId} className="line-clamp-3 text-base leading-snug font-semibold text-gray-900 group-hover:text-brand-700">
          {paper.title}
        </h3>

        <div className="mt-auto space-y-2 pt-4 text-sm text-gray-500">
          <p className="flex min-w-0 items-center gap-2">
            <Building2 aria-hidden className="size-4 shrink-0 text-gray-400" />
            <span className="truncate">{paper.examBoardName}</span>
          </p>
          <p className="flex items-center gap-2" title="Uploaded on">
            <CalendarDays aria-hidden className="size-4 shrink-0 text-gray-400" />
            {formatTimestampDate(paper.createdAt)}
          </p>
        </div>
      </div>
    </article>
  )
}

/**
 * The card's shape while the list loads.
 */
export function PastPaperCardSkeleton() {
  return (
    <div aria-hidden className="flex min-h-80 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="h-44 skeleton border-b border-gray-100 bg-gray-50" />
      <div className="flex flex-1 flex-col p-5">
        <div className="h-5 w-4/5 skeleton rounded bg-gray-100" />
        <div className="mt-2 h-5 w-3/5 skeleton rounded bg-gray-100" />
        <div className="mt-auto space-y-2 pt-4">
          <div className="h-4 w-32 skeleton rounded bg-gray-100" />
          <div className="h-4 w-24 skeleton rounded bg-gray-100" />
        </div>
      </div>
    </div>
  )
}
