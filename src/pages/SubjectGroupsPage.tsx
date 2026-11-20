import { ClipboardList } from 'lucide-react'
import { DataTable, deleteAction, editAction, noRowActions, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ACTION_LABELS, EMPTY_STATE_TEXT, ENTITIES, PAGE_TITLES, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import {
  SubjectGroupFormDialog,
  type SubjectGroupListItem,
  subjectGroupColumns,
  useDeleteSubjectGroup,
  useSubjectGroups,
} from '@/features/subject-groups'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'

export function SubjectGroupsPage() {
  const { isAdmin: canEdit } = usePermissions()
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState()
  const subjectGroups = useSubjectGroups(tableState.query)
  const deleteGroup = useDeleteSubjectGroup()
  const { confirm, dialog } = useConfirm()
  const form = useFormDialog()

  const groupActions = (group: SubjectGroupListItem): RowAction[] => [
    editAction(() => form.openEdit(group.id!)),
    deleteAction({
      confirm,
      entity: ENTITIES.subjectGroup,
      name: group.name,
      warning: "A group used by a test can't be deleted.",
      run: () => deleteGroup.mutateAsync(group.id!),
    }),
  ]

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.subjectGroups}
        actions={canEdit && <AddButton onClick={form.openCreate}>{ACTION_LABELS.add(ENTITIES.subjectGroup)}</AddButton>}
      />

      <DataTable
        label="Subject Groups"
        columns={subjectGroupColumns}
        query={subjectGroups}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={canEdit ? groupActions : noRowActions}
        searchPlaceholder={SEARCH_PLACEHOLDERS.subjectGroup}
        emptyState={
          <EmptyState
            icon={ClipboardList}
            title={tableState.isFiltered ? 'No subject groups match your search' : 'No subject groups yet'}
            description={tableState.isFiltered ? EMPTY_STATE_TEXT.tryDifferentName : 'Group subjects for a class and its sections.'}
          />
        }
      />

      {form.isOpen && <SubjectGroupFormDialog key={form.key} groupId={form.editing ?? undefined} onClose={form.close} />}
      {dialog}
    </>
  )
}
