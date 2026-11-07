import type { paths } from '@/@types/api'
import type { ExpenseType } from '../types/expense.types'
import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toFormData } from '@/services/form-data'
import { toPageRequest } from '@/utils/paging'

type ExpenseFormBody = NonNullable<paths['/api/v1/expenses']['put']['requestBody']>['content']['multipart/form-data']

// The [FromForm] fields; the attachment goes alongside them as a file.
export type ExpenseFields = Omit<ExpenseFormBody, 'attachment'>

export const expensesService = {
  list: (query: PageQuery, type: ExpenseType | undefined) =>
    unwrap(api.POST('/api/v1/expenses', { body: { ...toPageRequest(query), type } })),

  get: (id: number) => unwrap(api.GET('/api/v1/expenses/{id}', { params: { path: { id } } })),

  // Multipart. Creates the expense, or updates it when the fields have an Id; without a new
  // attachment an update keeps the current one.
  save: (fields: ExpenseFields, attachment: File | null) =>
    unwrap(
      api.PUT('/api/v1/expenses', {
        body: fields,
        bodySerializer: (body) => toFormData({ ...body, attachment }),
      }),
    ),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/expenses/{id}', { params: { path: { id } } })),
}
