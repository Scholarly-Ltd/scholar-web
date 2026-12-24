import { clsx } from 'clsx'
import { useState } from 'react'
import type { CurrentUser } from '@/features/auth'
import { initials } from '@/utils/format'

/**
 * What fills the signed-in user's avatar: their institute's logo, or their initials when there is
 * no logo (a super admin has no institute) or it can't be loaded. The logo covers the parent, which
 * must be `relative` and sets the size, shape and the initials' colours.
 */
export function UserAvatar({ user, className }: { user: CurrentUser; className?: string }) {
  const [failedLogo, setFailedLogo] = useState<string | null>(null)
  const logoUrl = user.institute?.logoUrl

  if (!logoUrl || logoUrl === failedLogo) {
    return initials(user.fullName || user.email)
  }

  return (
    <img
      src={logoUrl}
      alt=""
      onError={() => setFailedLogo(logoUrl)}
      className={clsx('absolute inset-0 size-full rounded-[inherit] bg-white object-contain p-1', className)}
    />
  )
}
