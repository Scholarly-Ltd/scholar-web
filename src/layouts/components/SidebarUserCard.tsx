import { A11Y_LABELS } from '@/constants/labels'
import { ROLE_LABELS, type Role } from '@/constants/roles'
import { useAuth } from '@/hooks/useAuth'
import { initials } from '@/utils/format'

/**
 * Who is signed in: name, email and roles, pinned to the top of the sidebar.
 */
export function SidebarUserCard() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  const displayName = user.fullName || user.email

  return (
    <section
      aria-label={A11Y_LABELS.signedInUser}
      className="glass-panel mx-3 mt-3 flex shrink-0 items-center gap-3 rounded-2xl p-3"
    >
      <span
        aria-hidden
        className="glass-pill inline-flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white"
      >
        {initials(displayName)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-100" title={displayName}>
          {displayName}
        </p>
        <p className="truncate text-xs text-slate-400" title={user.email}>
          {user.email}
        </p>
        <ul aria-label={A11Y_LABELS.roles} className="mt-1.5 flex flex-wrap gap-1">
          {user.roles.map((role) => (
            <li
              key={role}
              className="glass-pill rounded-full px-2 py-0.5 text-[11px] font-medium text-slate-200"
            >
              {ROLE_LABELS[role as Role] ?? role}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
