import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { A11Y_LABELS, ACTION_LABELS } from '@/constants/labels'
import { PROGRESS_MESSAGES } from '@/constants/messages'
import { useAuth } from '@/hooks/useAuth'
import { initials } from '@/utils/format'

export function UserMenu() {
  const { user, logout } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  if (!user) {
    return null
  }

  const displayName = user.fullName || user.email

  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-100">
        <span className="inline-flex size-9 items-center justify-center rounded-full bg-brand-600 text-sm font-medium text-white">
          {initials(displayName)}
        </span>
        <span className="sr-only">{A11Y_LABELS.openUserMenu}</span>
      </summary>

      <div className="absolute right-0 z-50 mt-2 w-60 divide-y divide-gray-100 rounded-lg border border-gray-100 bg-white shadow-lg">
        <div className="px-4 py-3">
          <p className="truncate text-sm font-medium text-gray-900">{displayName}</p>
          <p className="truncate text-sm text-gray-500">{user.email}</p>
        </div>
        <div className="py-1">
          <button
            type="button"
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true)
              await logout()
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-60"
          >
            <LogOut aria-hidden className="size-4" />
            {signingOut ? PROGRESS_MESSAGES.signingOut : ACTION_LABELS.signOut}
          </button>
        </div>
      </div>
    </details>
  )
}
