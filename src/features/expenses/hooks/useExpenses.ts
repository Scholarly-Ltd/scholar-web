import type { ExpenseType } from '../types/expense.types'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { expensesService } from '../services/expenses.service'
import { expenseKeys } from './expenseKeys'

export function useExpenses(query: PageQuery, type: ExpenseType | undefined) {
  return useQuery({
    queryKey: expenseKeys.list(query, type),
    queryFn: () => expensesService.list(query, type),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
