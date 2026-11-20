import { ClipboardList, FilePlus2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { DataTable, deleteAction, editAction, noRowActions, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ACTION_LABELS, EMPTY_STATE_TEXT, ENTITIES, PAGE_TITLES } from '@/constants/labels'
import { ExamGroupFormDialog, type ExamGroupListItem, examGroupColumns, useDeleteExamGroup, useExamGroups } from '@/features/exam-groups'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'
import { paths } from '@/routes/paths'

export function ExamGroupsPage() {
  const navigate = useNavigate()
  const { isAdmin: canEdit } = usePermissions()
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState()
  const examGroups = useExamGroups(tableState.query)
  const deleteGroup = useDeleteExamGroup()
  const { confirm, dialog } = useConfirm()
  const form = useFormDialog()

  const groupActions = (group: ExamGroupListItem): RowAction[] => [
    editAction(() => form.openEdit(group.id!)),
    { label: ACTION_LABELS.add(ENTITIES.exam), icon: FilePlus2, onSelect: () => navigate(paths.examGroupExams(group.id!)) },
    deleteAction({
      confirm,
      entity: ENTITIES.examGroup,
      name: group.name,
      warning: "A group that still has exams can't be deleted; delete its exams first.",
      run: () => deleteGroup.mutateAsync(group.id!),
    }),
  ]

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.examGroups}
        actions={canEdit && <AddButton onClick={form.openCreate}>{ACTION_LABELS.add(ENTITIES.examGroup)}</AddButton>}
      />

      <DataTable
        label="Exam Groups"
        columns={examGroupColumns}
        query={examGroups}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={canEdit ? groupActions : noRowActions}
        searchPlaceholder="Search exam group"
        emptyState={
          <EmptyState
            icon={ClipboardList}
            title={tableState.isFiltered ? 'No exam groups match your search' : 'No exam groups yet'}
            description={tableState.isFiltered ? EMPTY_STATE_TEXT.tryDifferentName : 'Add an exam group, such as a mid-term or final.'}
          />
        }
      />

      {form.isOpen && <ExamGroupFormDialog key={form.key} groupId={form.editing ?? undefined} onClose={form.close} />}
      {dialog}
    </>
  )
}
