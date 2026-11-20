import { Link } from 'react-router'
import { ACTION_LABELS, documentTitle } from '@/constants/labels'
import { ERROR_MESSAGES } from '@/constants/messages'
import { ROUTES } from '@/routes/paths'

export function NotFoundPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <title>{documentTitle(ERROR_MESSAGES.notFoundTitle)}</title>
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="text-2xl font-semibold text-gray-900">{ERROR_MESSAGES.notFoundTitle}</h1>
      <p className="text-sm text-gray-500">{ERROR_MESSAGES.notFoundDescription}</p>
      <Link to={ROUTES.home} className="mt-2 text-sm font-medium text-brand-600 hover:text-brand-700">
        {ACTION_LABELS.goToDashboard}
      </Link>
    </div>
  )
}
