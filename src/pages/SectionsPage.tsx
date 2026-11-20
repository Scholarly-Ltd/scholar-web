import { Rows3 } from 'lucide-react'
import { DataTable, deleteAction, editAction, noRowActions, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ACTION_LABELS, EMPTY_STATE_TEXT, ENTITIES, FIELD_LABELS, PAGE_TITLES, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import { SectionFormDialog, type SectionListItem, sectionColumns, useDeleteSection, useSections } from '@/features/sections'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'

export function SectionsPage() {
  const { isAdmin: canEdit } = usePermissions()
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState()
  const sections = useSections(tableState.query)
  const deleteSection = useDeleteSection()
  const { confirm, dialog } = useConfirm()
  // The section form edits the list row itself; it needs no separate load.
  const form = useFormDialog<SectionListItem>()

  const sectionActions = (section: SectionListItem): RowAction[] => [
    editAction(() => form.openEdit(section)),
    deleteAction({
      confirm,
      entity: ENTITIES.section,
      name: section.name,
      warning: "Sections used by a class, subject group or exam can't be deleted.",
      run: () => deleteSection.mutateAsync(section.id!),
    }),
  ]

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.sections}
        actions={canEdit && <AddButton onClick={form.openCreate}>{ACTION_LABELS.add(ENTITIES.section)}</AddButton>}
      />

      <DataTable
        label={FIELD_LABELS.sections}
        columns={sectionColumns}
        query={sections}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={canEdit ? sectionActions : noRowActions}
        searchPlaceholder={SEARCH_PLACEHOLDERS.section}
        emptyState={
          <EmptyState
            icon={Rows3}
            title={tableState.isFiltered ? 'No sections match your search' : 'No sections yet'}
            description={tableState.isFiltered ? EMPTY_STATE_TEXT.tryDifferentName : 'Add your first section to start organising classes.'}
          />
        }
      />

      {form.isOpen && <SectionFormDialog key={form.key} section={form.editing} onClose={form.close} />}
      {dialog}
    </>
  )
}
