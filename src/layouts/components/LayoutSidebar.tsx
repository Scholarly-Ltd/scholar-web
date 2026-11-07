import { type ReactNode, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { useSidebarSlot } from '../sidebar-slot'

/**
 * Shows `children` in the layout's sidebar, in place of the navigation, while the page is open:
 *
 *   <LayoutSidebar><PaperSettingsEditor /></LayoutSidebar>
 *
 * A portal, so the sidebar stays in the page's React tree and shares its state and context.
 * Leaving the page brings the navigation back.
 */
export function LayoutSidebar({ children }: { children: ReactNode }) {
  const { target, claim } = useSidebarSlot()

  // Before paint, so the navigation never flashes before the page's sidebar replaces it.
  useLayoutEffect(() => claim(), [claim])

  return target ? createPortal(children, target) : null
}
