import { ClipboardList, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { DataTable, noRowActions, type RowAction, useDataTableState } from '@/components/data-table'
import { Alert } from '@/components/ui/Alert'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'
import { isAdmin } from '@/features/auth'
import { ExamFormDialog, type ExamListItem, examColumns, useDeleteExam, useExamGroup, useExams } from '@/features/exam-groups'
import { useAuth } from '@/hooks/useAuth'
import { useConfirm } from '@/hooks/useConfirm'
import { PageHeader } from '@/layouts/components/PageHeader'
import { ROUTES } from '@/routes/paths'

export function AddExamPage() {
  const examGroupId = Number(useParams().examGroupId) || undefined
  const group = useExamGroup(examGroupId)

  if (examGroupId === undefined) {
    return <Alert>Exam group not found.</Alert>
  }

  if (!group.data) {
    // A failed load is reported by the query client's toast, with Try again.
    return group.error ? null : <PageSpinner />
  }

  return <ExamGroupExams examGroupId={examGroupId} groupName={group.data.name ?? ''} instituteId={group.data.instituteId ?? 0} />
}

interface ExamGroupExamsProps {
  examGroupId: number
  groupName: string
  instituteId: number
}

/**
 * An exam group's exams; Add exam and each row's Edit open the exam form in a dialog.
 */
function ExamGroupExams({ examGroupId, groupName, instituteId }: ExamGroupExamsProps) {
  const { user } = useAuth()
  const canEdit = isAdmin(user)

  const tableState = useDataTableState()
  const exams = useExams(examGroupId, tableState.query)
  const deleteExam = useDeleteExam()
  const { confirm, dialog } = useConfirm()

  const [form, setForm] = useState<number | null | undefined>(undefined)

  const examActions = (exam: ExamListItem): RowAction[] => [
    { label: 'Edit', icon: Pencil, onSelect: () => setForm(exam.id!) },
    {
      label: 'Delete',
      icon: Trash2,
      tone: 'danger',
      separatorBefore: true,
      onSelect: () =>
        confirm({
          title: 'Delete exam',
          message: (
            <>
              Delete exam <strong className="text-gray-900">{exam.name}</strong>? This can't be undone.
            </>
          ),
          confirmLabel: 'Delete',
          run: () => deleteExam.mutateAsync(exam.id!),
        }),
    },
  ]

  const isSearching = tableState.search !== ''

  const addButton = canEdit && (
    <AddButton onClick={() => setForm(null)}>Add exam</AddButton>
  )

  return (
    <>
      <PageHeader title="Exams" description={`Exam group: ${groupName}`} actions={addButton} backTo={ROUTES.examGroups} />

      <DataTable
        label="Exams"
        title={`Exams in ${groupName}`}
        columns={examColumns}
        query={exams}
        state={tableState}
        getRowId={(exam) => String(exam.id)}
        selectable
        rowActions={canEdit ? examActions : noRowActions}
        searchPlaceholder="Search exam"
        emptyState={
          <EmptyState
            icon={ClipboardList}
            title={isSearching ? 'No exams match your search' : 'No exams yet'}
            description={isSearching ? 'Try a different name or session.' : 'Exams you add appear here.'}
          />
        }
      />

      {form !== undefined && (
        <ExamFormDialog
          key={form ?? 'new'}
          examGroupId={examGroupId}
          instituteId={instituteId}
          examId={form ?? undefined}
          onClose={() => setForm(undefined)}
        />
      )}
      {dialog}
    </>
  )
}
