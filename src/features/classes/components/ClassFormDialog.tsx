import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { MultiCombobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels, NO_MATCH_MESSAGES, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import { InstituteCombobox, toOptions, useInstituteSectionOptions } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { applyFieldErrors } from '@/services/api-error'
import { instituteIdField, requiredText } from '@/utils/validation'
import { useClass, useSaveClass } from '../hooks/useClassMutations'

/**
 * A class's sections must all belong to one institute, so a super admin picks the institute
 * first and then only its sections are offered.
 */
function classSchema(choosesInstitute: boolean) {
  return z.object({
    name: requiredText('Class name is required.', 50),
    instituteId: instituteIdField(choosesInstitute),
    sectionIds: z.array(z.string()).min(1, 'Select at least one section.'),
  })
}

type ClassForm = z.infer<ReturnType<typeof classSchema>>

interface ClassFormDialogProps {
  /**
   * The class to edit; leave it out to add one.
   */
  classId?: number
  onClose: () => void
}

export function ClassFormDialog({ classId, onClose }: ClassFormDialogProps) {
  const existing = useClass(classId)

  return (
    <LoadingDialog
      loading={classId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.class)}
      error={existing.error}
      onClose={onClose}
    >
      <ClassFormFields
        classId={classId}
        defaults={{
          name: existing.data?.name ?? '',
          instituteId: existing.data ? String(existing.data.instituteId) : '',
          sectionIds: existing.data?.sectionIds?.map(String) ?? [],
        }}
        onClose={onClose}
      />
    </LoadingDialog>
  )
}

function ClassFormFields({ classId, defaults, onClose }: { classId?: number; defaults: ClassForm; onClose: () => void }) {
  const { seesAllInstitutes } = usePermissions()
  const choosesInstitute = seesAllInstitutes
  const isEditing = classId !== undefined
  const labels = formDialogLabels(ENTITIES.class, isEditing)

  const saveClass = useSaveClass()

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ClassForm>({ resolver: zodResolver(classSchema(choosesInstitute)), defaultValues: defaults })

  const instituteId = Number(useWatch({ control, name: 'instituteId' })) || undefined
  // Admins get their own institute's sections; a super admin's wait for an institute.
  const sections = useInstituteSectionOptions(instituteId, !choosesInstitute || instituteId !== undefined)

  const sectionOptions = useMemo(() => toOptions(sections.data), [sections.data])

  const waitingForInstitute = choosesInstitute && instituteId === undefined

  // Closing mid-save would lose the outcome, so the dialog waits for it.
  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async ({ name, sectionIds }) => {
    try {
      await saveClass.mutateAsync({ id: classId ?? null, name, sectionIds: sectionIds.map(Number) })
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['name', 'sectionIds'])) {
        toast.error(error)
      }
    }
  })

  return (
    <Dialog
      open
      size={DIALOG_SIZES.lg}
      title={labels.title}
      onClose={close}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={close} disabled={isSubmitting}>
            {ACTION_LABELS.cancel}
          </Button>
          <Button type="submit" form="class-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="class-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label={FIELD_LABELS.institute} htmlFor="class-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <InstituteCombobox
                  id="class-institute"
                  ref={field.ref}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value)
                    // Sections belong to one institute, so a new institute clears them.
                    setValue('sectionIds', [])
                  }}
                  onBlur={field.onBlur}
                  invalid={!!errors.instituteId}
                />
              )}
            />
          </FormField>
        )}

        <FormField
          label={FIELD_LABELS.name}
          htmlFor="class-name"
          error={errors.name?.message}
          required
          hint="For example: Grade 5, Class 9 or O Level."
        >
          <Input id="class-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <FormField
          label={FIELD_LABELS.sections}
          htmlFor="class-sections"
          error={errors.sectionIds?.message}
          required
          hint={waitingForInstitute ? 'Select an institute first.' : 'The sections this class is taught in.'}
        >
          <Controller
            control={control}
            name="sectionIds"
            render={({ field }) => (
              <MultiCombobox
                id="class-sections"
                ref={field.ref}
                options={sectionOptions}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                disabled={waitingForInstitute}
                loading={!waitingForInstitute && sections.isPending}
                placeholder={SEARCH_PLACEHOLDERS.sections}
                emptyMessage={sectionOptions?.length === 0 ? 'No sections yet. Add one on the Sections page.' : NO_MATCH_MESSAGES.sections}
                invalid={!!errors.sectionIds}
              />
            )}
          />
        </FormField>
      </form>
    </Dialog>
  )
}
