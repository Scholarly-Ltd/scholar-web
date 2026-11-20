import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { SIDEBAR_SCROLLS, type SidebarScroll } from './variants'

interface SidebarLayoutProps {
  sidebar: ReactNode
  // Names the sidebar for screen readers, e.g. "Chapters and topics".
  sidebarLabel: string
  children: ReactNode
  /**
   * `pane` (default): the content scrolls as a whole. `content`: the content is a flex column of
   * the pane's height and scrolls a part itself (a `min-h-0 flex-1 overflow-y-auto` child), so
   * what's above it, such as filters, stays put.
   */
  scroll?: SidebarScroll
}

/**
 * Content with a sidebar beside it, each scrolling on its own: the app's sidebar pattern for a
 * dialog or panel (the app's own sidebar is MainLayout's; both are w-80). It fills its parent's
 * height, so put it somewhere of fixed height, such as a `flush` Dialog. On a phone the sidebar
 * sits on top.
 *
 * Both panes are `relative`: an absolutely positioned descendant (an sr-only label, say) is then
 * placed and clipped inside its pane. Without it, it's placed against the dialog, far down the
 * list, and the whole dialog grows a scrollbar onto empty space. A part that scrolls itself
 * should be `relative` for the same reason.
 */
export function SidebarLayout({ sidebar, sidebarLabel, children, scroll = SIDEBAR_SCROLLS.pane }: SidebarLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
      <aside
        aria-label={sidebarLabel}
        className="relative max-h-[40%] shrink-0 overflow-y-auto border-b border-gray-200 bg-gray-50 p-4 sm:max-h-none sm:w-80 sm:border-r sm:border-b-0"
      >
        {sidebar}
      </aside>
      <div className={clsx('relative min-h-0 min-w-0 flex-1 p-6', scroll === SIDEBAR_SCROLLS.pane ? 'overflow-y-auto' : 'flex flex-col')}>
        {children}
      </div>
    </div>
  )
}
