import { EllipsisVertical } from 'lucide-react'
import { Fragment } from 'react'
import { Button } from '@/components/ui/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { BUTTON_SIZES, MENU_ALIGNS, type MenuAlign } from '@/components/ui/variants'
import { A11Y_LABELS } from '@/constants/labels'
import { ROW_ACTION_MESSAGES } from '@/constants/messages'
import type { RowAction } from './table-hook'

interface RowActionsMenuProps {
  actions: RowAction[]
  // Name the record when the menu isn't in a labelled table row: "Actions for Mid-term paper".
  label?: string
  align?: MenuAlign
}

export function RowActionsMenu({ actions, label = A11Y_LABELS.rowActions, align = MENU_ALIGNS.start }: RowActionsMenuProps) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          size={BUTTON_SIZES.iconLg}
          aria-label={label}
          className="data-[state=open]:border-white/25 data-[state=open]:text-white"
        >
          <EllipsisVertical aria-hidden className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        {actions.length === 0 && <DropdownMenuItem disabled>{ROW_ACTION_MESSAGES.noActions}</DropdownMenuItem>}
        {actions.map(({ label, icon: Icon, onSelect, tone, disabled, separatorBefore }, index) => (
          <Fragment key={label}>
            {/* Never above the first item, where it would only add a line. */}
            {separatorBefore && index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem tone={tone} disabled={disabled} onSelect={onSelect}>
              {Icon && <Icon aria-hidden className="size-4" />}
              {label}
            </DropdownMenuItem>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
