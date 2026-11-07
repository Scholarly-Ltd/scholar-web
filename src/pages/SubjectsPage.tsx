import { BookOpenCheck } from 'lucide-react'
import { DataTable, deleteAction, editAction, noRowActions, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { type InstituteSubjectListItem, SubjectFormDialog, subjectColumns, useDeleteSubject, useSubjects } from '@/features/subjects'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'

export function SubjectsPage() {
  const { isAdmin: canEdit } = usePermissions()
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState()
  const subjects = useSubjects(tableState.query)
  const deleteSubject = useDeleteSubject()
  const { confirm, dialog } = useConfirm()
  const form = useFormDialog()

  const subjectActions = (subject: InstituteSubjectListItem): RowAction[] => [
    editAction(() => form.openEdit(subject.id!)),
    deleteAction({
      confirm,
      entity: 'subject',
      name: subject.name,
      warning: "A subject used by a subject group, exam or test can't be deleted.",
      run: () => deleteSubject.mutateAsync(subject.id!),
    }),
  ]

  return (
    <>
      <PageHeader title="Subjects" actions={canEdit && <AddButton onClick={form.openCreate}>Add subject</AddButton>} />

      <DataTable
        label="Subjects"
        columns={subjectColumns}
        query={subjects}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={canEdit ? subjectActions : noRowActions}
        searchPlaceholder="Search subject"
        emptyState={
          <EmptyState
            icon={BookOpenCheck}
            title={tableState.isFiltered ? 'No subjects match your search' : 'No subjects yet'}
            description={tableState.isFiltered ? 'Try a different name or code.' : 'Add the subjects your institute teaches.'}
          />
        }
      />

      {form.isOpen && <SubjectFormDialog key={form.key} subjectId={form.editing ?? undefined} onClose={form.close} />}
      {dialog}
    </>
  )
}
