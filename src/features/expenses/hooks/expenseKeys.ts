import type { ExpenseType } from '../types/expense.types'
import type { PageQuery } from '@/@types/paging'

export const expenseKeys = {
  all: ['expenses'] as const,
  list: (query: PageQuery, type: ExpenseType | undefined) => [...expenseKeys.all, 'list', query, type] as const,
}
