import { PAGE_TITLES } from '@/constants/labels'
import { PaperSettingsEditor } from '@/features/paper-settings'
import { PageHeader } from '@/layouts/components/PageHeader'

/**
 * How generated papers look. Super admins pick the institute first; institute admins edit their own.
 */
export function PaperSettingsPage() {
  return (
    <>
      <PageHeader title={PAGE_TITLES.paperSettings} description="How generated papers look." />
      <PaperSettingsEditor />
    </>
  )
}
