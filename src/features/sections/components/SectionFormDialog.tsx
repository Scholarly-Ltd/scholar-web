import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { toast } from '@/components/ui/toast'
import { isSuperAdmin } from '@/features/auth'
import { toOptions, useInstituteOptions } from '@/features/lookups'
import { useAuth } from '@/hooks/useAuth'
import { applyFieldErrors } from '@/services/api-error'
import { useSaveSection } from '../hooks/useSectionMutations'
import type { SectionListItem } from '../types/section.types'

/**
 * The institute is required only when the user must choose one (super admins creating).
 */
function sectionSchema(choosesInstitute: boolean) {
  return z.object({
    name: z.string().trim().min(1, 'Section name is required.').max(50, 'Use 50 characters or fewer.'),
    instituteId: choosesInstitute ? z.string().min(1, 'Select an institute.') : z.string(),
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
  const { user } = useAuth()
  const isEditing = section !== null
  // Only super admins pick an institute, and only when creating.
  const choosesInstitute = isSuperAdmin(user) && !isEditing

  const institutes = useInstituteOptions(choosesInstitute)
  const instituteOptions = useMemo(() => toOptions(institutes.data), [institutes.data])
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
      size="lg"
      title={isEditing ? 'Edit section' : 'Add section'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="section-form" loading={isSubmitting}>
            {isEditing ? 'Save changes' : 'Add section'}
          </Button>
        </>
      }
    >
      <form id="section-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label="Institute" htmlFor="section-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <Combobox
                  id="section-institute"
                  ref={field.ref}
                  options={instituteOptions}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  loading={institutes.isPending}
                  placeholder="Search institute"
                  emptyMessage="No institutes match"
                  invalid={!!errors.instituteId}
                />
              )}
            />
          </FormField>
        )}

        <FormField label="Name" htmlFor="section-name" error={errors.name?.message} required hint="For example: A, Blue or Morning.">
          <Input id="section-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>
      </form>
    </Dialog>
  )
}
