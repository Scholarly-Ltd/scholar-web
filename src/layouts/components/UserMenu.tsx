import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/DropdownMenu'
import { BUTTON_SIZES } from '@/components/ui/variants'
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
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button size={BUTTON_SIZES.iconLg} aria-label={A11Y_LABELS.openUserMenu}>
          {initials(displayName)}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-60 divide-y divide-white/8 overflow-hidden rounded-2xl p-0">
        <div className="px-4 py-3">
          <p className="truncate text-sm font-medium text-slate-100">{displayName}</p>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
        </div>
        <div className="py-1">
          <DropdownMenuItem
            disabled={signingOut}
            onSelect={async () => {
              setSigningOut(true)
              await logout()
            }}
            className="rounded-none px-4 py-2 text-slate-300"
          >
            <LogOut aria-hidden className="size-4" />
            {signingOut ? PROGRESS_MESSAGES.signingOut : ACTION_LABELS.signOut}
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
