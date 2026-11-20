import { clsx } from 'clsx'
import { NavLink } from 'react-router'
import { A11Y_LABELS } from '@/constants/labels'
import { navigation } from '@/constants/navigation'
import { hasAnyRole } from '@/features/auth'
import { useAuth } from '@/hooks/useAuth'

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()

  const groups = navigation
    .map((group) => ({ ...group, items: group.items.filter((item) => !item.roles || hasAnyRole(user, item.roles)) }))
    .filter((group) => group.items.length > 0)

  return (
    <nav aria-label={A11Y_LABELS.mainNavigation} className="space-y-5 px-3 py-4">
      {groups.map((group, index) => (
        <div key={group.label ?? index}>
          {group.label && <p className="mb-1.5 px-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">{group.label}</p>}
          <ul className="space-y-1.5">
            {group.items.map(({ label, to, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 rounded-full border border-transparent px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'border-white/10 bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100',
                    )
                  }
                >
                  <Icon aria-hidden className="size-4 shrink-0" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
