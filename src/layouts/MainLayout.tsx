import { clsx } from 'clsx'
import { GraduationCap, Menu, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { A11Y_LABELS, APP_NAME } from '@/constants/labels'
import { useAuth } from '@/hooks/useAuth'
import { useInstituteScope } from '@/hooks/useInstituteScope'
import { usePermissions } from '@/hooks/usePermissions'
import { InstituteSwitcher } from './components/InstituteSwitcher'
import { Sidebar } from './components/Sidebar'
import { SidebarUserCard } from './components/SidebarUserCard'
import { UserMenu } from './components/UserMenu'
import { type SidebarSlot, SidebarSlotContext } from './sidebar-slot'
import { ROUTES } from '@/routes/paths'

/**
 * Top bar, sidebar and the routed page. The sidebar slides in on small screens. It shows the
 * navigation, unless the page puts its own content there with <LayoutSidebar>.
 */
export function MainLayout() {
  const { user } = useAuth()
  const { instituteId } = useInstituteScope()
  const { isSuperAdmin } = usePermissions()
  const { pathname } = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const shownPathname = useRef(pathname)

  // A new page: move focus to it, so keyboard and screen reader users start there instead of on
  // the link they left. Only the path counts; a search or filter change stays on the same page.
  useEffect(() => {
    if (shownPathname.current !== pathname) {
      shownPathname.current = pathname
      mainRef.current?.focus({ preventScroll: true })
    }
  }, [pathname])

  // Esc closes the slide-in sidebar on small screens and returns focus to the button that opened it.
  useEffect(() => {
    if (!sidebarOpen) {
      return
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        toggleRef.current?.focus()
      }
    }

    document.addEventListener('keydown', closeOnEscape)

    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  const [slotTarget, setSlotTarget] = useState<HTMLElement | null>(null)
  // A count, not a flag: while one page's sidebar unmounts the next may already have claimed it.
  const [claims, setClaims] = useState(0)
  const pageOwnsSidebar = claims > 0

  const claim = useCallback(() => {
    setClaims((count) => count + 1)
    return () => setClaims((count) => count - 1)
  }, [])

  const sidebarSlot = useMemo<SidebarSlot>(() => ({ target: slotTarget, claim }), [slotTarget, claim])

  return (
    // Printing shows only the page: no header or sidebar, and the scrolling area grows to fit.
    <SidebarSlotContext value={sidebarSlot}>
      <div className="flex h-full flex-col bg-(--surface-base) text-slate-100 print:h-auto">
        <header className="glass-panel sticky top-0 z-40 rounded-none border-x-0 border-t-0 print:hidden">
          <div className="flex h-14 items-center justify-between px-4 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setSidebarOpen((open) => !open)}
                aria-expanded={sidebarOpen}
                aria-controls="app-sidebar"
                className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-white/8 hover:text-white lg:hidden"
              >
                {sidebarOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
                <span className="sr-only">{A11Y_LABELS.toggleSidebar}</span>
              </button>
              <Link to={ROUTES.home} className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-white">
                <span className="rounded-xl border border-violet-400/20 bg-violet-500/15 p-2 text-violet-300">
                  <GraduationCap aria-hidden className="size-5" />
                </span>
                {/* A super admin's institute picker needs the room on a phone; the logo still links home. */}
                <span className={clsx(isSuperAdmin && 'max-sm:sr-only')}>{APP_NAME}</span>
              </Link>
              {user?.institute && (
                <span className="hidden truncate border-l border-white/10 pl-3 text-sm text-slate-400 sm:inline">
                  {user.institute.name}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <InstituteSwitcher />
              <UserMenu />
            </div>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 print:block">
          {sidebarOpen && (
            <div
              aria-hidden
              className="fixed inset-0 top-14 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          <aside
            id="app-sidebar"
            className={clsx(
              // One width for the navigation and a page's own sidebar, so the page doesn't shift between them.
              // `visibility` transitions too, so the closed sidebar slides out first and then leaves the
              // tab order: off-screen links would otherwise still take keyboard focus.
              'glass-panel fixed top-14 bottom-0 z-30 flex w-80 shrink-0 flex-col rounded-none border-x-0 border-y-0 border-r border-white/8 shadow-none transition-[translate,visibility]',
              'lg:visible lg:static lg:translate-x-0 print:hidden',
              sidebarOpen ? 'translate-x-0' : 'invisible -translate-x-full',
            )}
          >
            {!pageOwnsSidebar && (
              <>
                {/* The user card stays pinned above; only the links scroll. */}
                <SidebarUserCard />
                <div className="scrollbar-hidden relative min-h-0 flex-1 overflow-y-auto">
                  <Sidebar onNavigate={() => setSidebarOpen(false)} />
                </div>
              </>
            )}

            {/* Where <LayoutSidebar> renders. Scrolls on its own, padded like <main> (see StickyActionBar).
                Every scrolling area here is `relative`, so absolutely positioned content stays inside it. */}
            <div
              ref={setSlotTarget}
              className={clsx(
                'scrollbar-hidden relative min-h-0 flex-1 overflow-y-auto px-(--scroll-px) py-(--scroll-py) text-gray-900 [--scroll-px:1rem] [--scroll-py:1rem]',
                !pageOwnsSidebar && 'hidden',
              )}
            />
          </aside>

          {/* The padding is declared as --scroll-px/--scroll-py, so a StickyActionBar can reach the edges. */}
          <main
            ref={mainRef}
            tabIndex={-1}
            className="app-surface scrollbar-hidden relative flex min-w-0 flex-1 flex-col overflow-y-auto px-(--scroll-px) py-(--scroll-py) outline-none [--scroll-px:1rem] [--scroll-py:1.5rem] sm:[--scroll-px:1.5rem] print:block print:overflow-visible print:p-0"
          >
            {/* Each page (and each institute picked in the top bar) starts afresh and settles into place:
                a new institute's page shouldn't keep the old one's filters and choices. Keyed by the path
                only, so a search or filter change in the URL doesn't replay it. */}
            <div key={`${instituteId ?? 'all'}:${pathname}`} className="page-enter flex min-w-0 flex-1 flex-col print:block">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarSlotContext>
  )
}
