import type { LucideIcon } from 'lucide-react'

export interface Stat {
  label: string
  value: number
  hint?: string
  icon: LucideIcon
  accent?: 'violet' | 'orange' | 'emerald'
}
