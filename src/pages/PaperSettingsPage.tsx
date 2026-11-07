import { PaperSettingsEditor } from '@/features/paper-settings'
import { PageHeader } from '@/layouts/components/PageHeader'

/**
 * How generated papers look. Super admins pick the institute first; institute admins edit their own.
 */
export function PaperSettingsPage() {
  return (
    <>
      <PageHeader title="Paper Settings" description="How generated papers look." />
      <PaperSettingsEditor />
    </>
  )
}
