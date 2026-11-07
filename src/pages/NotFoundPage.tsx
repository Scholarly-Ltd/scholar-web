import { Link } from 'react-router'
import { ROUTES } from '@/routes/paths'

export function NotFoundPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <title>Page not found · Scholar</title>
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="text-2xl font-semibold text-gray-900">Page not found</h1>
      <p className="text-sm text-gray-500">The page you're looking for doesn't exist or has moved.</p>
      <Link to={ROUTES.home} className="mt-2 text-sm font-medium text-brand-600 hover:text-brand-700">
        Go to the dashboard
      </Link>
    </div>
  )
}
