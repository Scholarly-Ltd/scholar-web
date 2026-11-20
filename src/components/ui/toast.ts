import { Toast } from '@base-ui/react/toast'
import type { ReactNode } from 'react'
import { errorMessage } from '@/services/api-error'
import { TOAST_TYPES, type ToastType } from './variants'

export interface ToastOptions {
  description?: ReactNode
  // Milliseconds before it closes itself; 0 keeps it open until dismissed.
  timeout?: number
  // Showing a toast with the id of one still on screen updates it instead of stacking a copy,
  // e.g. a form failing twice in a row.
  id?: string
  // A button in the toast, e.g. "Try again". The toast closes when it's pressed.
  action?: { label: string; onClick: () => void }
}

/**
 * The one store every toast goes through. Module-level, so toasts can be raised from anywhere:
 * components, mutation callbacks, plain functions. <Toaster /> renders them.
 */
export const toastManager = Toast.createToastManager()

const show = (type: ToastType, title: ReactNode, { action, ...options }: ToastOptions & { priority?: 'low' | 'high' } = {}) => {
  const id: string = toastManager.add({
    type,
    title,
    ...options,
    actionProps: action && {
      children: action.label,
      onClick: () => {
        toastManager.close(id)
        action.onClick()
      },
    },
  })

  return id
}

export const toast = {
  success: (title: ReactNode, options?: ToastOptions) => show(TOAST_TYPES.success, title, options),

  info: (title: ReactNode, options?: ToastOptions) => show(TOAST_TYPES.info, title, options),

  /**
   * Takes a message, or anything thrown (an ApiError shows the API's message). Announced
   * assertively and kept up longer than the others, since it's something to read.
   */
  error: (error: unknown, options?: ToastOptions) =>
    show(TOAST_TYPES.error, typeof error === 'string' ? error : errorMessage(error), { priority: 'high', timeout: 8000, ...options }),

  // Closes one toast, or all of them without an id.
  dismiss: (id?: string) => toastManager.close(id),
}
