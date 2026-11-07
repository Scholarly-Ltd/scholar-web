import type { Stat } from '../types/dashboard.types'

/**
 * Sized by its own width (a container query), not the screen: in a narrow card the icon sits
 * above the label so the text keeps the full width; from 13rem it moves to the right.
 */
export function StatCard({ label, value, hint, icon: Icon }: Stat) {
  return (
    <div className="@container rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-col gap-3 p-4 @[13rem]:flex-row-reverse @[13rem]:items-start @[13rem]:justify-between @[13rem]:p-5">
        <div className="w-fit shrink-0 rounded-lg bg-brand-50 p-2.5 text-brand-600">
          <Icon aria-hidden className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums">{value.toLocaleString()}</p>
          {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
        </div>
      </div>
    </div>
  )
}
