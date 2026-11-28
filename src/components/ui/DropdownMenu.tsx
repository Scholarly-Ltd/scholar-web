import * as Menu from '@radix-ui/react-dropdown-menu'
import { clsx } from 'clsx'
import type { ComponentProps } from 'react'
import { MENU_ALIGNS, type MenuItemTone, TONES } from './variants'

export const DropdownMenu = Menu.Root

export const DropdownMenuTrigger = Menu.Trigger

export function DropdownMenuContent({ className, align = MENU_ALIGNS.end, sideOffset = 4, ...props }: ComponentProps<typeof Menu.Content>) {
  return (
    // Portalled, so it isn't clipped by scrolling containers such as a table body.
    <Menu.Portal>
      <Menu.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={clsx('menu-motion z-50 min-w-40 rounded-lg border border-gray-200 bg-white p-1 text-sm shadow-lg', className)}
        {...props}
      />
    </Menu.Portal>
  )
}

interface DropdownMenuItemProps extends ComponentProps<typeof Menu.Item> {
  tone?: MenuItemTone
}

export function DropdownMenuItem({ tone = TONES.default, className, ...props }: DropdownMenuItemProps) {
  return (
    <Menu.Item
      className={clsx(
        'flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 outline-none select-none',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        tone === TONES.danger ? 'text-red-600 data-highlighted:bg-red-50' : 'text-gray-700 data-highlighted:bg-gray-100',
        className,
      )}
      {...props}
    />
  )
}

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof Menu.Separator>) {
  return <Menu.Separator className={clsx('my-1 h-px bg-gray-100', className)} {...props} />
}
