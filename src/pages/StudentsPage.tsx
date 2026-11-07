import { GraduationCap } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { DataTable, type RowAction, rowIdFromId, toggleActiveAction, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import {
  STUDENT_FILTER_KEYS,
  StudentFiltersBar,
  type StudentListItem,
  studentColumns,
  toStudentFilters,
  useSetStudentActive,
  useStudents,
} from '@/features/students'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { PageHeader } from '@/layouts/components/PageHeader'
import { ROUTES } from '@/routes/paths'

export function StudentsPage() {
  const navigate = useNavigate()
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState({ filterKeys: STUDENT_FILTER_KEYS })
  const filters = useMemo(() => toStudentFilters(tableState.filters), [tableState.filters])
  const students = useStudents(tableState.query, filters)
  const setActive = useSetStudentActive()

  const studentActions = (student: StudentListItem): RowAction[] => [
    toggleActiveAction({
      active: student.isActive,
      entity: 'student',
      name: student.fullName,
      run: (active) => setActive.mutateAsync({ id: student.id!, active }),
    }),
  ]

  return (
    <>
      <PageHeader title="Students" actions={<AddButton onClick={() => navigate(ROUTES.registerStudent)}>Add student</AddButton>} />

      <DataTable
        label="Students"
        columns={studentColumns}
        query={students}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={studentActions}
        searchPlaceholder="Search student"
        toolbar={<StudentFiltersBar values={tableState.filters} onChange={tableState.setFilters} />}
        emptyState={
          <EmptyState
            icon={GraduationCap}
            title={tableState.isFiltered ? 'No students match your search or filters' : 'No students yet'}
            description={tableState.isFiltered ? 'Try a different name or clear the filters.' : 'Add your first student to get started.'}
          />
        }
      />
    </>
  )
}
