import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels } from '@/constants/labels'
import { InstituteCombobox } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { applyFieldErrors } from '@/services/api-error'
import { instituteIdField, requiredText } from '@/utils/validation'
import { useSaveSection } from '../hooks/useSectionMutations'
import type { SectionListItem } from '../types/section.types'

/**
 * The institute is required only when the user must choose one (a super admin creating one with no institute selected in the top bar).
 */
function sectionSchema(choosesInstitute: boolean) {
  return z.object({
    name: requiredText('Section name is required.', 50),
    instituteId: instituteIdField(choosesInstitute),
  })
}

type SectionForm = z.infer<ReturnType<typeof sectionSchema>>

interface SectionFormDialogProps {
  /**
   * The section being edited, or null to create one.
   */
  section: SectionListItem | null
  onClose: () => void
}

/**
 * Mounted only while open (with a key per section), so every opening starts from a fresh form.
 */
export function SectionFormDialog({ section, onClose }: SectionFormDialogProps) {
  const { seesAllInstitutes } = usePermissions()
  const isEditing = section !== null
  const labels = formDialogLabels(ENTITIES.section, isEditing)
  // Only super admins pick an institute, and only when creating.
  const choosesInstitute = seesAllInstitutes && !isEditing

  const saveSection = useSaveSection()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SectionForm>({
    resolver: zodResolver(sectionSchema(choosesInstitute)),
    defaultValues: { name: section?.name ?? '', instituteId: '' },
  })

  const onSubmit = handleSubmit(async ({ name, instituteId }) => {
    try {
      await saveSection.mutateAsync({ id: section?.id ?? null, name, instituteId: choosesInstitute ? Number(instituteId) : null })
      onClose()
    } catch (error) {
      const handled = applyFieldErrors(error, setError, ['name', 'instituteId'])

      if (!handled) {
        toast.error(error)
      }
    }
  })

  return (
    <Dialog
      open
      size={DIALOG_SIZES.lg}
      title={labels.title}
      onClose={onClose}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={onClose} disabled={isSubmitting}>
            {ACTION_LABELS.cancel}
          </Button>
          <Button type="submit" form="section-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="section-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label={FIELD_LABELS.institute} htmlFor="section-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <InstituteCombobox
                  id="section-institute"
                  ref={field.ref}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={!!errors.instituteId}
                />
              )}
            />
          </FormField>
        )}

        <FormField
          label={FIELD_LABELS.name}
          htmlFor="section-name"
          error={errors.name?.message}
          required
          hint="For example: A, Blue or Morning."
        >
          <Input id="section-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>
      </form>
    </Dialog>
  )
}
