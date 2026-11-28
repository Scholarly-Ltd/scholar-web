import { PageSpinner } from '@/components/ui/Spinner'
import { FIELD_HINTS } from '@/constants/labels'
import { usePermissions } from '@/hooks/usePermissions'
import { usePaperSettings, usePaperSettingsOptions } from '../hooks/usePaperSettings'
import { PAPER_SETTINGS_VARIANTS, type PaperSettingsVariant } from '../constants'
import { PaperSettingsForm } from './PaperSettingsForm'

/**
 * An institute's paper settings, loaded and editable: the caller's own institute, or for a super
 * admin the one picked in the top bar. Fits a page or a sidebar (see FormSection); `variant`
 * decides what the form offers.
 */
export function PaperSettingsEditor({ variant = PAPER_SETTINGS_VARIANTS.page }: { variant?: PaperSettingsVariant }) {
  const { seesAllInstitutes } = usePermissions()
  // Settings belong to one institute, so a super admin seeing all of them has none to edit yet.
  const instituteChosen = !seesAllInstitutes

  const settings = usePaperSettings(instituteChosen)
  const options = usePaperSettingsOptions()

  const failed = [settings, options].find((query) => query.error)

  let content

  if (failed) {
    // Reported by the query client's toast, with Try again.
    content = null
  } else if (!options.data) {
    // The dropdowns can't be drawn without their choices.
    content = <PageSpinner label="Loading settings…" />
  } else {
    content = (
      <PaperSettingsForm
        // A fresh form per institute, filled with its values; one institute's edits never carry over.
        key={settings.data?.instituteId ?? 'defaults'}
        settings={settings.data}
        options={options.data}
        disabled={!settings.data || settings.isPlaceholderData}
        variant={variant}
      />
    )
  }

  return (
    <>
      {/* The form is always shown: with the defaults, greyed out, until an institute's settings arrive. */}
      {!instituteChosen && (
        <p
          role="status"
          className={
            variant === PAPER_SETTINGS_VARIANTS.page
              ? 'mb-6 rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500'
              : 'mb-4 text-sm text-gray-500'
          }
        >
          {FIELD_HINTS.selectInstituteInTopBar} to edit its paper settings.
        </p>
      )}

      {content}
    </>
  )
}
