import { Layers } from 'lucide-react'
import { DataTable, deleteAction, editAction, noRowActions, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ACTION_LABELS, EMPTY_STATE_TEXT, ENTITIES, FIELD_LABELS, PAGE_TITLES, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import { ClassFormDialog, type ClassListItem, classColumns, useClasses, useDeleteClass } from '@/features/classes'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'

export function ClassesPage() {
  const { isAdmin: canEdit } = usePermissions()
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState()
  const classes = useClasses(tableState.query)
  const deleteClass = useDeleteClass()
  const { confirm, dialog } = useConfirm()
  const form = useFormDialog()

  const classActions = (item: ClassListItem): RowAction[] => [
    editAction(() => form.openEdit(item.id!)),
    deleteAction({
      confirm,
      entity: ENTITIES.class,
      name: item.name,
      warning: "A class with students, subject groups or exams can't be deleted.",
      run: () => deleteClass.mutateAsync(item.id!),
    }),
  ]

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.classes}
        actions={canEdit && <AddButton onClick={form.openCreate}>{ACTION_LABELS.add(ENTITIES.class)}</AddButton>}
      />

      <DataTable
        label={FIELD_LABELS.classes}
        columns={classColumns}
        query={classes}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={canEdit ? classActions : noRowActions}
        searchPlaceholder={SEARCH_PLACEHOLDERS.class}
        emptyState={
          <EmptyState
            icon={Layers}
            title={tableState.isFiltered ? 'No classes match your search' : 'No classes yet'}
            description={
              tableState.isFiltered ? EMPTY_STATE_TEXT.tryDifferentName : 'Add your first class and choose the sections it is taught in.'
            }
          />
        }
      />

      {form.isOpen && <ClassFormDialog key={form.key} classId={form.editing ?? undefined} onClose={form.close} />}
      {dialog}
    </>
  )
}
