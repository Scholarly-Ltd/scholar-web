import { clsx } from 'clsx'
import type { ReactNode } from 'react'

/**
 * A bar of actions pinned to the bottom of the scrolling area while the content scrolls under
 * it: a form's Save, a step's Next. It spans the area edge to edge with the shared glass surface.
 * The area declares its padding as --scroll-px and --scroll-py (MainLayout's <main> and page
 * sidebar do), and the bar cancels it.
 */
export function StickyActionBar({ className, children }: {
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={clsx(
        'glass-panel sticky -bottom-(--scroll-py) -mx-(--scroll-px) -mb-(--scroll-py) flex items-center justify-end gap-3 rounded-t-2xl border-x-0 border-b-0 px-(--scroll-px) py-3',
        className,
      )}
    >
      {children}
    </div>
  )
}
