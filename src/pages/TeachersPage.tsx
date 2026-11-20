import { Users } from 'lucide-react'
import { DataTable, deleteAction, editAction, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, PAGE_TITLES } from '@/constants/labels'
import { TeacherFormDialog, type TeacherListItem, teacherColumns, useDeleteTeacher, useTeachers } from '@/features/teachers'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { PageHeader } from '@/layouts/components/PageHeader'

// Only admins reach this page, and only they may manage teachers.
export function TeachersPage() {
  const tableState = useDataTableState()
  const teachers = useTeachers(tableState.query)
  const deleteTeacher = useDeleteTeacher()
  const { confirm, dialog } = useConfirm()
  // A teacher's id is their user id, a string.
  const form = useFormDialog<string>()

  const teacherActions = (teacher: TeacherListItem): RowAction[] => [
    editAction(() => form.openEdit(teacher.id!)),
    deleteAction({
      confirm,
      entity: ENTITIES.teacher,
      // A teacher who hasn't set a name yet is listed without one.
      name: teacher.name || 'this teacher',
      warning: "Their account is deleted too, so they can't sign in again. This can't be undone.",
      run: () => deleteTeacher.mutateAsync(teacher.id!),
    }),
  ]

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.teachers}
        actions={<AddButton onClick={form.openCreate}>{ACTION_LABELS.add(ENTITIES.teacher)}</AddButton>}
      />

      <DataTable
        label={FIELD_LABELS.teachers}
        columns={teacherColumns}
        query={teachers}
        state={tableState}
        getRowId={rowIdFromId}
        selectable
        rowActions={teacherActions}
        searchPlaceholder="Search teacher"
        emptyState={
          <EmptyState
            icon={Users}
            title={tableState.isFiltered ? 'No teachers match your search' : 'No teachers yet'}
            description={tableState.isFiltered ? 'Try a name, email, subject or class.' : undefined}
          />
        }
      />

      {form.isOpen && <TeacherFormDialog key={form.key} teacherId={form.editing ?? undefined} onClose={form.close} />}
      {dialog}
    </>
  )
}
