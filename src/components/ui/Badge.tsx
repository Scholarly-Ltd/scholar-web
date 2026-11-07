import { clsx } from 'clsx'
import type { ReactNode } from 'react'

type Tone = 'green' | 'gray' | 'amber' | 'red'

const tones: Record<Tone, string> = {
  green: 'bg-green-50 text-green-700 ring-green-600/20',
  gray: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
}

export function Badge({ tone = 'gray', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={clsx('inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-medium ring-1 ring-inset', tones[tone])}>
      {children}
    </span>
  )
}

export function ActiveBadge({ active }: { active: boolean | undefined }) {
  return <Badge tone={active ? 'green' : 'gray'}>{active ? 'Active' : 'Inactive'}</Badge>
}
