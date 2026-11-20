import { FilePlus2, FileStack } from 'lucide-react'
import { useNavigate } from 'react-router'
import { DataTable, deleteAction, editAction, noRowActions, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ACTION_LABELS, EMPTY_STATE_TEXT, ENTITIES, PAGE_TITLES } from '@/constants/labels'
import { TestGroupFormDialog, type TestGroupListItem, testGroupColumns, useDeleteTestGroup, useTestGroups } from '@/features/test-groups'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'
import { paths } from '@/routes/paths'

export function TestGroupsPage() {
  const navigate = useNavigate()
  const { isAdmin: canEdit } = usePermissions()
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState()
  const testGroups = useTestGroups(tableState.query)
  const deleteGroup = useDeleteTestGroup()
  const { confirm, dialog } = useConfirm()
  const form = useFormDialog()

  const groupActions = (group: TestGroupListItem): RowAction[] => [
    editAction(() => form.openEdit(group.id!)),
    { label: ACTION_LABELS.add(ENTITIES.test), icon: FilePlus2, onSelect: () => navigate(paths.testGroupAddTest(group.id!)) },
    deleteAction({ confirm, entity: ENTITIES.testGroup, name: group.name, run: () => deleteGroup.mutateAsync(group.id!) }),
  ]

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.testGroups}
        actions={canEdit && <AddButton onClick={form.openCreate}>{ACTION_LABELS.add(ENTITIES.testGroup)}</AddButton>}
      />

      <DataTable
        label="Test Groups"
        columns={testGroupColumns}
        query={testGroups}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={canEdit ? groupActions : noRowActions}
        searchPlaceholder="Search test group"
        emptyState={
          <EmptyState
            icon={FileStack}
            title={tableState.isFiltered ? 'No test groups match your search' : 'No test groups yet'}
            description={tableState.isFiltered ? EMPTY_STATE_TEXT.tryDifferentName : 'Add a test group to collect related tests.'}
          />
        }
      />

      {form.isOpen && <TestGroupFormDialog key={form.key} groupId={form.editing ?? undefined} onClose={form.close} />}
      {dialog}
    </>
  )
}
