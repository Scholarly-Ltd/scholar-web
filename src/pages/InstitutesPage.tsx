import { Building2 } from 'lucide-react'
import { DataTable, editAction, type RowAction, rowIdFromId, toggleActiveAction, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ACTION_LABELS, EMPTY_STATE_TEXT, ENTITIES, FIELD_LABELS, PAGE_TITLES, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import { InstituteFormDialog, type InstituteListItem, instituteColumns, useInstitutes, useSetInstituteActive } from '@/features/institutes'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { PageHeader } from '@/layouts/components/PageHeader'

// Only super admins see this page (and the API allows only them these actions).
export function InstitutesPage() {
  const tableState = useDataTableState()
  const institutes = useInstitutes(tableState.query)
  const setActive = useSetInstituteActive()
  const { confirm, dialog } = useConfirm()
  const form = useFormDialog()

  const instituteActions = (institute: InstituteListItem): RowAction[] => [
    editAction(() => form.openEdit(institute.id!)),
    toggleActiveAction({
      confirm,
      active: institute.isActive,
      entity: ENTITIES.institute,
      name: institute.name,
      run: (active) => setActive.mutateAsync({ id: institute.id!, active }),
    }),
  ]

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.institutes}
        actions={<AddButton onClick={form.openCreate}>{ACTION_LABELS.add(ENTITIES.institute)}</AddButton>}
      />

      <DataTable
        label={FIELD_LABELS.institutes}
        columns={instituteColumns}
        query={institutes}
        state={tableState}
        getRowId={rowIdFromId}
        selectable
        rowActions={instituteActions}
        searchPlaceholder={SEARCH_PLACEHOLDERS.institute}
        emptyState={
          <EmptyState
            icon={Building2}
            title={tableState.isFiltered ? 'No institutes match your search' : 'No institutes yet'}
            description={tableState.isFiltered ? EMPTY_STATE_TEXT.tryDifferentName : 'Add an institute and its admin account.'}
          />
        }
      />

      {form.isOpen && <InstituteFormDialog key={form.key} instituteId={form.editing ?? undefined} onClose={form.close} />}
      {dialog}
    </>
  )
}
