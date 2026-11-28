import { Construction } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/layouts/components/PageHeader'

/**
 * Placeholder for areas the API already serves but the React app hasn't ported yet.
 */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="rounded-xl border border-gray-200 bg-white">
        <EmptyState icon={Construction} title="Coming soon" description={`${title} is being moved to the new app.`} />
      </div>
    </>
  )
}
