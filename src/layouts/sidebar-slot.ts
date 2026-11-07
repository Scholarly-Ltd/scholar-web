import { createContext, useContext } from 'react'

export interface SidebarSlot {
  // The element a page's own sidebar is portalled into; null until the layout has mounted it.
  target: HTMLElement | null
  // Hides the navigation in favour of the page's sidebar. Returns the undo, for an effect's cleanup.
  claim: () => () => void
}

export const SidebarSlotContext = createContext<SidebarSlot | null>(null)

export function useSidebarSlot(): SidebarSlot {
  const slot = useContext(SidebarSlotContext)

  if (!slot) {
    throw new Error('LayoutSidebar must be rendered inside MainLayout.')
  }

  return slot
}
