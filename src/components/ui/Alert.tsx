import { clsx } from 'clsx'
import { CircleAlert, CircleCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { ALERT_TONES, type AlertTone } from './variants'

interface AlertProps {
  tone?: AlertTone
  children: ReactNode
}

export function Alert({ tone = ALERT_TONES.error, children }: AlertProps) {
  const isError = tone === ALERT_TONES.error
  const Icon = isError ? CircleAlert : CircleCheck

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={clsx(
        'flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm',
        isError ? 'border-red-200 bg-red-50 text-red-800' : 'border-green-200 bg-green-50 text-green-800',
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  )
}
