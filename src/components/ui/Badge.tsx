import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { STATUS_LABELS } from '@/constants/labels'
import { BADGE_TONES, type BadgeTone } from './variants'

const tones: Record<BadgeTone, string> = {
  [BADGE_TONES.green]: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/25',
  [BADGE_TONES.gray]: 'bg-white/6 text-slate-300 ring-white/12',
  [BADGE_TONES.amber]: 'bg-amber-400/10 text-amber-300 ring-amber-400/25',
  [BADGE_TONES.red]: 'bg-red-400/10 text-red-300 ring-red-400/25',
}

export function Badge({ tone = BADGE_TONES.gray, children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset',
        tones[tone],
      )}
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
