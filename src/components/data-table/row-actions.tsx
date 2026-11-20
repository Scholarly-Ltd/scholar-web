import { CircleCheck, CircleOff, Pencil, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { toast } from '@/components/ui/toast'
import { TONES } from '@/components/ui/variants'
import { ACTION_LABELS, type Entity } from '@/constants/labels'
import { CONFIRM_MESSAGES } from '@/constants/messages'
import type { ConfirmRequest } from '@/hooks/useConfirm'
import type { RowAction } from './table-hook'

export function editAction(onSelect: () => void): RowAction {
  return { label: ACTION_LABELS.edit, icon: Pencil, onSelect }
}

interface DeleteConfirmationOptions {
  // What is deleted: ENTITIES.class, ENTITIES.examGroup.
  entity: Entity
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
export function deleteConfirmation({
  entity,
  name,
  warning = CONFIRM_MESSAGES.cannotUndo,
  run,
}: DeleteConfirmationOptions): ConfirmRequest {
  return {
    title: `${ACTION_LABELS.delete} ${entity}`,
    message: (
      <>
        {ACTION_LABELS.delete} {entity} <strong className="text-gray-900">{name}</strong>? {warning}
      </>
    ),
    confirmLabel: ACTION_LABELS.delete,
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
    label: ACTION_LABELS.delete,
    icon: Trash2,
    tone: TONES.danger,
    separatorBefore: true,
    onSelect: () => confirm(deleteConfirmation(options)),
  }
}

interface ToggleActiveActionOptions {
  // The row's current state; the action offers the opposite.
  active: boolean | null | undefined
  // What is (de)activated: ENTITIES.institute, ENTITIES.student.
  entity: Entity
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
  const verb = next ? ACTION_LABELS.activate : ACTION_LABELS.deactivate
  const switchState = () => run(next)

  return {
    label: verb,
    icon: next ? CircleCheck : CircleOff,
    tone: next ? TONES.default : TONES.danger,
    separatorBefore: true,
    onSelect: confirm
      ? () =>
          confirm({
            title: `${verb} ${entity}`,
            message: (
              <>
                {verb} {entity} <strong className="text-gray-900">{name}</strong>? {!next && CONFIRM_MESSAGES.canActivateAgain}
              </>
            ),
            confirmLabel: verb,
            tone: next ? TONES.primary : TONES.danger,
            run: switchState,
          })
      : () => {
          switchState().catch((error: unknown) => toast.error(error))
        },
  }
}
