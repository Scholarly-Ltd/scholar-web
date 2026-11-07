import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type ExpenseFields, expensesService } from '../services/expenses.service'
import { expenseKeys } from './expenseKeys'

export function useExpense(id: number | undefined) {
  return useQuery({
    queryKey: [...expenseKeys.all, 'detail', id],
    queryFn: () => expensesService.get(id!),
    enabled: id !== undefined,
  })
}

/**
 * Adds an expense, or updates one when the fields have an Id.
 */
export function useSaveExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ fields, attachment }: { fields: ExpenseFields; attachment: File | null }) => expensesService.save(fields, attachment),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: expenseKeys.all }),
  })
}

export function useDeleteExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => expensesService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: expenseKeys.all }),
  })
}
