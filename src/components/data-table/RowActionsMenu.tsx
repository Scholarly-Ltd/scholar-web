import { EllipsisVertical } from 'lucide-react'
import { Fragment } from 'react'
import { Button } from '@/components/ui/Button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/DropdownMenu'
import type { RowAction } from './table-hook'

interface RowActionsMenuProps {
  actions: RowAction[]
  // Name the record when the menu isn't in a labelled table row: "Actions for Mid-term paper".
  label?: string
  align?: 'start' | 'end'
}

export function RowActionsMenu({ actions, label = 'Row actions', align = 'start' }: RowActionsMenuProps) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} className="data-[state=open]:bg-gray-100">
          <EllipsisVertical aria-hidden className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        {actions.length === 0 && <DropdownMenuItem disabled>No actions available</DropdownMenuItem>}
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
