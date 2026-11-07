import type { components } from '@/@types/api'

export type ExpenseListItem = components['schemas']['ExpenseListItem']

export type ExpenseType = components['schemas']['ExpenseType']

/**
 * The API's ExpenseType values. It sends and accepts the name.
 */
export const EXPENSE_TYPES = [
  'Salaries',
  'Utilities',
  'Rent',
  'Maintenance',
  'Supplies',
  'Transport',
  'Marketing',
  'Misc',
] as const satisfies readonly ExpenseType[]

/**
 * The type filter as kept in the URL: "" for all types, otherwise the type's name (?type=Rent).
 */
export function toExpenseType(value: string): ExpenseType | undefined {
  return EXPENSE_TYPES.find((type) => type === value)
}
