import { type PointerEvent, useRef } from 'react'
import { A11Y_LABELS, FILTER_LABELS, GREETINGS } from '@/constants/labels'
import { ROLE_LABELS, type Role } from '@/constants/roles'
import { useInstituteOptions } from '@/features/lookups'
import { useAuth } from '@/hooks/useAuth'
import { useCurrentMinute } from '@/hooks/useCurrentMinute'
import { useInstituteScope } from '@/hooks/useInstituteScope'
import { usePermissions } from '@/hooks/usePermissions'
import { dayPart } from '@/utils/dates'
import { formatClock } from '@/utils/format'
import { UserAvatar } from './UserAvatar'

/**
 * Who is signed in, as a school ID card pinned to the top of the sidebar: institute, role, name and
 * email, with a greeting and clock. Behind them is a sky that follows the time of day. The card leans
 * towards the cursor and catches the light (see id-card.css).
 */
export function SidebarUserCard() {
  const { user } = useAuth()
  const instituteName = useCardInstitute()
  const cardRef = useRef<HTMLDivElement>(null)
  const now = useCurrentMinute()
  const part = dayPart(now)

  if (!user) {
    return null
  }

  const displayName = user.fullName || user.email

  // Written straight to the element: a render for every mouse move would be wasted work.
  const tilt = (event: PointerEvent<HTMLElement>) => {
    const card = cardRef.current

    // A finger covers the card and never hovers, so touch leaves it flat.
    if (!card || event.pointerType === 'touch') {
      return
    }

    // Measured on the still wrapper, not the card, whose own box moves as it leans.
    const box = event.currentTarget.getBoundingClientRect()
    // Where the cursor is, from -1 (left, top) to 1 (right, bottom).
    const x = ((event.clientX - box.left) / box.width) * 2 - 1
    const y = ((event.clientY - box.top) / box.height) * 2 - 1

    card.dataset.tilting = ''
    card.style.setProperty('--lean-x', x.toFixed(3))
    card.style.setProperty('--lean-y', y.toFixed(3))
  }

  const settle = () => {
    const card = cardRef.current

    if (card) {
      delete card.dataset.tilting
      card.removeAttribute('style')
    }
  }

  return (
    <section
      aria-label={A11Y_LABELS.signedInUser}
      onPointerMove={tilt}
      onPointerLeave={settle}
      className="mx-3 mt-3 shrink-0 perspective-[700px]"
    >
      <div ref={cardRef} data-sky={part} className="id-card relative flex h-44 flex-col overflow-hidden rounded-xl p-3.5 text-white">
        <Sky />

        <div className="relative flex items-center justify-between gap-2">
          <p className="truncate text-xs" title={instituteName}>
            {instituteName}
          </p>
          <ul aria-label={A11Y_LABELS.roles} className="flex shrink-0 gap-1">
            {user.roles.map((role) => (
              <li key={role} className="rounded-md bg-white/15 px-1.5 py-0.5 text-[11px] font-medium">
                {ROLE_LABELS[role as Role] ?? role}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative mt-2.5 text-lg leading-6 font-semibold">{GREETINGS[part]}</p>
        <time dateTime={now.toISOString()} className="relative text-xs tabular-nums">
          {formatClock(now)}
        </time>

        <div className="relative mt-auto flex items-center gap-3">
          <span
            aria-hidden
            className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-semibold text-brand-700"
          >
            <UserAvatar user={user} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium" title={displayName}>
              {displayName}
            </p>
            <p className="truncate text-xs text-brand-100" title={user.email}>
              {user.email}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * The scenery behind the card's text. Each layer drifts by its own amount as the card leans.
 */
function Sky() {
  return (
    <div aria-hidden className="sky">
      <div className="sky-stars" />
      <div className="sky-orb" />
      <div className="sky-cloud" />
      <div className="sky-hill sky-hill-far" />
      <div className="sky-hill sky-hill-near" />
    </div>
  )
}

/**
 * The user's own institute; for a super admin, the one picked in the top bar, or all of them.
 */
function useCardInstitute(): string {
  const { user } = useAuth()
  const { isSuperAdmin } = usePermissions()
  const { instituteId } = useInstituteScope()
  const institutes = useInstituteOptions(isSuperAdmin)

  if (!isSuperAdmin) {
    return user?.institute?.name ?? ''
  }

  // Empty while the list loads, rather than wrongly saying "All institutes".
  return instituteId === null ? FILTER_LABELS.allInstitutes : (institutes.data?.find(({ id }) => id === instituteId)?.name ?? '')
}
