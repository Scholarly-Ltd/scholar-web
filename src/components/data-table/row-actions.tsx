import { CircleCheck, CircleOff, Pencil, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { toast } from '@/components/ui/toast'
import type { ConfirmRequest } from '@/hooks/useConfirm'
import type { RowAction } from './table-hook'

export function editAction(onSelect: () => void): RowAction {
  return { label: 'Edit', icon: Pencil, onSelect }
}

interface DeleteConfirmationOptions {
  // What is deleted, in lower case: "class", "exam group".
  entity: string
  // The row's name, shown in bold.
  name: ReactNode
  // Why the delete might be refused, or what it costs.
  warning?: string
  // The API call; the dialog shows its message if it throws.
  run: () => Promise<unknown>
}

/**
 * The confirm dialog for deleting a record: "Delete class <name>? <warning>". For a delete
 * button outside a ⋮ menu; in a menu, use deleteAction.
 */
export function deleteConfirmation({ entity, name, warning = "This can't be undone.", run }: DeleteConfirmationOptions): ConfirmRequest {
  return {
    title: `Delete ${entity}`,
    message: (
      <>
        Delete {entity} <strong className="text-gray-900">{name}</strong>? {warning}
      </>
    ),
    confirmLabel: 'Delete',
    run,
  }
}

interface DeleteActionOptions extends DeleteConfirmationOptions {
  // From useConfirm(): the page's one confirm dialog.
  confirm: (request: ConfirmRequest) => void
}

/**
 * The ⋮ menu's Delete, which asks first.
 */
export function deleteAction({ confirm, ...options }: DeleteActionOptions): RowAction {
  return {
    label: 'Delete',
    icon: Trash2,
    tone: 'danger',
    separatorBefore: true,
    onSelect: () => confirm(deleteConfirmation(options)),
  }
}

interface ToggleActiveActionOptions {
  // The row's current state; the action offers the opposite.
  active: boolean | null | undefined
  // What is (de)activated, in lower case: "institute", "student".
  entity: string
  // The row's name, shown in bold.
  name: ReactNode
  // The API call, given the state to switch to.
  run: (active: boolean) => Promise<unknown>
  // From useConfirm(): asks first, and the dialog shows a failure. Without it the switch is
  // immediate and a failure is toasted.
  confirm?: (request: ConfirmRequest) => void
}

/**
 * The ⋮ menu's Deactivate, or Activate for an inactive row.
 */
export function toggleActiveAction({ active, entity, name, run, confirm }: ToggleActiveActionOptions): RowAction {
  const next = !active
  const verb = next ? 'Activate' : 'Deactivate'
  const switchState = () => run(next)

  return {
    label: verb,
    icon: next ? CircleCheck : CircleOff,
    tone: next ? 'default' : 'danger',
    separatorBefore: true,
    onSelect: confirm
      ? () =>
          confirm({
            title: `${verb} ${entity}`,
            message: next ? (
              <>
                Activate {entity} <strong className="text-gray-900">{name}</strong> again?
              </>
            ) : (
              <>
                Deactivate {entity} <strong className="text-gray-900">{name}</strong>? You can activate it again at any time.
              </>
            ),
            confirmLabel: verb,
            tone: next ? 'primary' : 'danger',
            run: switchState,
          })
      : () => {
          switchState().catch((error: unknown) => toast.error(error))
        },
  }
}
