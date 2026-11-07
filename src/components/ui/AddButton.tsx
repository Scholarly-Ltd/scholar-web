import { Plus } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Button } from './Button'

/**
 * A page header's primary "Add …" button.
 */
export function AddButton({ children, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button {...props}>
      <Plus aria-hidden className="size-4" />
      {children}
    </Button>
  )
}
