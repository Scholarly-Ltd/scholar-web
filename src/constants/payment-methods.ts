import type { components } from '@/@types/api'

export type PaymentMethod = components['schemas']['PaymentMethod']

/**
 * The API's PaymentMethod values. It sends and accepts the name.
 */
export const PAYMENT_METHODS = ['Cash', 'BankTransfer', 'Card', 'Cheque', 'Online', 'Other'] as const satisfies readonly PaymentMethod[]
