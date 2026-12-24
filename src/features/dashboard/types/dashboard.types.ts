import type { LucideIcon } from 'lucide-react'
import type { components } from '@/@types/api'

/**
 * How many were added in the period shown and in the one before it.
 */
export type Trend = components['schemas']['PeriodTrend']

export interface Stat {
  label: string
  value: number
  hint?: string
  trend?: Trend | null
  icon: LucideIcon
  accent?: 'violet' | 'orange' | 'emerald'
}
