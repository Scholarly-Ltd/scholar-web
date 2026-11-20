import { Paperclip, Receipt } from 'lucide-react'
import { DataTable, deleteAction, editAction, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { AddButton } from '@/components/ui/AddButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Input'
import { ACTION_LABELS, ENTITIES, PAGE_TITLES } from '@/constants/labels'
import {
  EXPENSE_TYPES,
  ExpenseFormDialog,
  type ExpenseListItem,
  expenseColumns,
  toExpenseType,
  useDeleteExpense,
  useExpenses,
} from '@/features/expenses'
import { useConfirm } from '@/hooks/useConfirm'
import { useFormDialog } from '@/hooks/useFormDialog'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'
import { safeUrl } from '@/utils/url'

const FILTER_KEYS = ['type'] as const

export function ExpensesPage() {
  const { isAdmin: canEdit } = usePermissions()
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState({ filterKeys: FILTER_KEYS })
  const type = toExpenseType(tableState.filters.type)
  const expenses = useExpenses(tableState.query, type)
  const deleteExpense = useDeleteExpense()
  const { confirm, dialog } = useConfirm()
  const form = useFormDialog()

  const expenseActions = (expense: ExpenseListItem): RowAction[] => {
    const attachmentUrl = safeUrl(expense.attachmentUrl)

    return [
      editAction(() => form.openEdit(expense.id!)),
      ...(attachmentUrl
        ? [{ label: 'View attachment', icon: Paperclip, onSelect: () => window.open(attachmentUrl, '_blank', 'noopener,noreferrer') }]
        : []),
      deleteAction({ confirm, entity: ENTITIES.expense, name: expense.name, run: () => deleteExpense.mutateAsync(expense.id!) }),
    ]
  }

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.expenses}
        actions={canEdit && <AddButton onClick={form.openCreate}>{ACTION_LABELS.add(ENTITIES.expense)}</AddButton>}
      />

      <DataTable
        label="Expenses"
        columns={expenseColumns}
        query={expenses}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={expenseActions}
        searchPlaceholder="Search expense"
        toolbar={
          <div className="w-40">
            <Select
              aria-label="Filter by type"
              value={type ?? ''}
              onChange={(event) => tableState.setFilters({ type: event.target.value || null })}
            >
              <option value="">All types</option>
              {EXPENSE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </div>
        }
        emptyState={
          <EmptyState
            icon={Receipt}
            title={tableState.isFiltered ? 'No expenses match your search or filter' : 'No expenses yet'}
            description={tableState.isFiltered ? 'Try a different name or type.' : 'Record your first expense, such as a bill or salary.'}
          />
        }
      />

      {form.isOpen && <ExpenseFormDialog key={form.key} expenseId={form.editing ?? undefined} onClose={form.close} />}
      {dialog}
    </>
  )
}
