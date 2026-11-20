import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { STATUS_LABELS } from '@/constants/labels'
import { BADGE_TONES, type BadgeTone } from './variants'

const tones: Record<BadgeTone, string> = {
  [BADGE_TONES.green]: 'bg-green-50 text-green-700 ring-green-600/20',
  [BADGE_TONES.gray]: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  [BADGE_TONES.amber]: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  [BADGE_TONES.red]: 'bg-red-50 text-red-700 ring-red-600/20',
}

export function Badge({ tone = BADGE_TONES.gray, children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={clsx('inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-medium ring-1 ring-inset', tones[tone])}
    >
      {children}
    </span>
  )
}

export function ActiveBadge({ active }: { active: boolean | undefined }) {
  return (
    <span
      className={clsx(
        'glass-pill inline-flex min-h-8 items-center gap-2 rounded-full px-3 text-xs leading-none font-medium',
        active ? 'text-emerald-300' : 'text-slate-300',
      )}
    >
      <span
        aria-hidden
        className={clsx(
          'size-1.5 shrink-0 rounded-full ring-1 ring-white/15',
          active ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' : 'bg-slate-400',
        )}
      />
      {active ? STATUS_LABELS.active : STATUS_LABELS.inactive}
    </span>
  )
}
