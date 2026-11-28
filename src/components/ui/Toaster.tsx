import { Toast } from '@base-ui/react/toast'
import { clsx } from 'clsx'
import { CircleAlert, CircleCheck, Info, type LucideIcon, X } from 'lucide-react'
import { ACTION_LABELS } from '@/constants/labels'
import { toastManager } from './toast'
import { TOAST_TYPES, type ToastType } from './variants'

const STYLES: Record<ToastType, { icon: LucideIcon; iconClass: string }> = {
  [TOAST_TYPES.success]: { icon: CircleCheck, iconClass: 'text-green-600' },
  [TOAST_TYPES.error]: { icon: CircleAlert, iconClass: 'text-red-600' },
  [TOAST_TYPES.info]: { icon: Info, iconClass: 'text-brand-600' },
}

function ToastList() {
  const { toasts } = Toast.useToastManager()

  return toasts.map((item) => {
    const { icon: Icon, iconClass } = STYLES[(item.type as ToastType | undefined) ?? TOAST_TYPES.info]

    return (
      <Toast.Root
        key={item.id}
        toast={item}
        swipeDirection="right"
        className={clsx(
          'pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-lg select-none',
          // Follows the finger while swiped; slides in and out from the right.
          'translate-x-(--toast-swipe-movement-x) transition-[translate,opacity] duration-260 ease-snappy data-ending-style:duration-150 data-ending-style:ease-exit',
          'data-starting-style:translate-x-[calc(100%+1rem)] data-starting-style:opacity-0',
          'data-ending-style:translate-x-[calc(100%+1rem)] data-ending-style:opacity-0',
          'data-swiping:transition-none motion-reduce:transition-opacity',
          // Past the limit: the oldest wait out of sight until a newer one closes.
          'data-limited:hidden',
        )}
      >
        <Icon aria-hidden className={clsx('mt-0.5 size-5 shrink-0', iconClass)} />

        <Toast.Content className="min-w-0 flex-1">
          <Toast.Title className="text-sm font-medium text-gray-900" />
          <Toast.Description className="mt-0.5 text-sm text-gray-600 empty:hidden" />
          {/* Renders only for a toast raised with an `action`. */}
          <Toast.Action className="mt-2 rounded-md text-sm font-medium text-brand-600 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-600" />
        </Toast.Content>

        <Toast.Close
          aria-label={ACTION_LABELS.dismiss}
          className="-m-1 shrink-0 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-2 focus-visible:outline-brand-600"
        >
          <X aria-hidden className="size-4" />
        </Toast.Close>
      </Toast.Root>
    )
  })
}

/**
 * Renders the toasts raised with `toast.*`. Mount once, at the app root.
 */
export function Toaster() {
  return (
    <Toast.Provider toastManager={toastManager} timeout={5000} limit={3}>
      <Toast.Portal>
        {/* Top right on wide screens; across the top, inside the gutters, on phones. */}
        <Toast.Viewport className="pointer-events-none fixed top-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none print:hidden">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}
