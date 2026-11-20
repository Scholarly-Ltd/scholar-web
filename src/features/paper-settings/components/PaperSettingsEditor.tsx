import { clsx } from 'clsx'
import { useId, useState } from 'react'
import { FormField } from '@/components/ui/FormField'
import { PageSpinner } from '@/components/ui/Spinner'
import { FIELD_LABELS } from '@/constants/labels'
import { InstituteCombobox } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { usePaperSettings, usePaperSettingsOptions } from '../hooks/usePaperSettings'
import { PAPER_SETTINGS_VARIANTS, type PaperSettingsVariant } from '../constants'
import { PaperSettingsForm } from './PaperSettingsForm'

/**
 * An institute's paper settings, loaded and editable: the caller's own institute, or for a super
 * admin the one they pick above the form. Fits a page or a sidebar (see FormSection); `variant`
 * decides what the form offers.
 */
export function PaperSettingsEditor({ variant = PAPER_SETTINGS_VARIANTS.page }: { variant?: PaperSettingsVariant }) {
  const { isSuperAdmin } = usePermissions()
  const instituteFieldId = useId()
  const [instituteValue, setInstituteValue] = useState('')
  const instituteId = Number(instituteValue) || undefined
  const instituteChosen = !isSuperAdmin || instituteId !== undefined

  const settings = usePaperSettings(isSuperAdmin ? instituteId : undefined, instituteChosen)
  const options = usePaperSettingsOptions()

  const failed = [settings, options].find((query) => query.error)

  // The form is always shown: with the defaults, greyed out, until an institute's settings arrive.
  const isLoadingSettings = instituteChosen && (settings.isPending || settings.isPlaceholderData)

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
      {isSuperAdmin && (
        <div
          className={clsx(
            'mb-6 flex flex-wrap items-end gap-x-4 gap-y-2',
            variant === PAPER_SETTINGS_VARIANTS.page && 'glass-panel rounded-2xl p-5',
          )}
        >
          <div className="w-full max-w-md">
            <FormField label={FIELD_LABELS.institute} htmlFor={instituteFieldId}>
              <InstituteCombobox id={instituteFieldId} value={instituteValue} onValueChange={setInstituteValue} />
            </FormField>
          </div>
          <p role="status" className="pb-2.5 text-sm text-gray-500">
            {isLoadingSettings && 'Loading its settings…'}
          </p>
        </div>
      )}

      {content}
    </>
  )
}
