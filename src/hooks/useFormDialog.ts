import { useCallback, useState } from 'react'

interface FormDialogState<TTarget> {
  isOpen: boolean
  editing: TTarget | null
  // Counts openings, so each one can mount a fresh form.
  opening: number
}

/**
 * Open/closed state for a page's add/edit form dialog. `editing` is what the dialog edits
 * (usually an id), or null while it adds a new record.
 *
 * Render the dialog only while `isOpen`, with `key={form.key}`, so every opening starts
 * from a fresh form instead of the last one's values:
 *
 *   {form.isOpen && <ClassFormDialog key={form.key} classId={form.editing ?? undefined} onClose={form.close} />}
 */
export function useFormDialog<TTarget = number>() {
  const [state, setState] = useState<FormDialogState<TTarget>>({ isOpen: false, editing: null, opening: 0 })

  const openCreate = useCallback(() => setState(({ opening }) => ({ isOpen: true, editing: null, opening: opening + 1 })), [])

  const openEdit = useCallback(
    (editing: TTarget) => setState(({ opening }) => ({ isOpen: true, editing, opening: opening + 1 })),
    [],
  )

  const close = useCallback(() => setState(({ opening }) => ({ isOpen: false, editing: null, opening })), [])

  return { isOpen: state.isOpen, editing: state.editing, key: state.opening, openCreate, openEdit, close }
}
