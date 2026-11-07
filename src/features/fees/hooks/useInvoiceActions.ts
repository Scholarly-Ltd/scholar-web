import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { feesService } from '../services/fees.service'
import type { RecordPaymentRequest } from '../types/invoice.types'
import { invoiceKeys } from './invoiceKeys'

export function useInvoice(id: number) {
  return useQuery({
    queryKey: [...invoiceKeys.all, 'detail', id],
    queryFn: () => feesService.invoice(id),
  })
}

export function useRecordPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: RecordPaymentRequest }) => feesService.recordPayment(id, body),
    // Paid, balance and status change on the list and the invoice itself.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invoiceKeys.all }),
  })
}

export function useSendReminder() {
  return useMutation({ mutationFn: (id: number) => feesService.sendReminder(id) })
}
