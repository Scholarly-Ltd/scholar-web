import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/ui/variants'
import { ACTION_LABELS, documentTitle as toDocumentTitle } from '@/constants/labels'

interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
  /**
   * Shows a back button, for pages opened from another page (not the sidebar's top-level pages).
   * It returns to the previous page; when there is none in this app (the page was opened directly
   * or reloaded), it goes to this path instead.
   */
  backTo?: string
  /**
   * The browser tab's title, when the heading isn't a good one (a greeting). Defaults to `title`.
   */
  documentTitle?: string
}

export function PageHeader({ title, description, actions, backTo, documentTitle = title }: PageHeaderProps) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
      {/* React moves it into <head>, so each page names the tab and screen readers announce it. */}
      <title>{toDocumentTitle(documentTitle)}</title>
      <div className="flex items-start gap-3">
        {backTo && <BackButton fallback={backTo} />}
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-gray-900">{title}</h1>
          {description && <p className="mt-1.5 text-sm text-gray-500">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

function BackButton({ fallback }: { fallback: string }) {
  const navigate = useNavigate()
  // React Router marks the first page of a visit with the key "default".
  const hasPreviousPage = useLocation().key !== 'default'

  return (
    <Button
      variant={BUTTON_VARIANTS.ghost}
      size={BUTTON_SIZES.icon}
      aria-label={ACTION_LABELS.back}
      className="-ml-2"
      onClick={() => (hasPreviousPage ? navigate(-1) : navigate(fallback))}
    >
      <ArrowLeft aria-hidden className="size-5" />
    </Button>
  )
}
