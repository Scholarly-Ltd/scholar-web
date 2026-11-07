import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox, MultiCombobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { isSuperAdmin } from '@/features/auth'
import { toOptions, useInstituteOptions, useInstituteSectionOptions } from '@/features/lookups'
import { useAuth } from '@/hooks/useAuth'
import { applyFieldErrors } from '@/services/api-error'
import { useClass, useSaveClass } from '../hooks/useClassMutations'

/**
 * A class's sections must all belong to one institute, so a super admin picks the institute
 * first and then only its sections are offered.
 */
function classSchema(choosesInstitute: boolean) {
  return z.object({
    name: z.string().trim().min(1, 'Class name is required.').max(50, 'Use 50 characters or fewer.'),
    instituteId: choosesInstitute ? z.string().min(1, 'Select an institute.') : z.string(),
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

  if (classId !== undefined && !existing.data) {
    return <LoadingDialog title="Edit class" error={existing.error} onClose={onClose} />
  }

  return (
    <ClassFormFields
      classId={classId}
      defaults={{
        name: existing.data?.name ?? '',
        instituteId: existing.data ? String(existing.data.instituteId) : '',
        sectionIds: existing.data?.sectionIds?.map(String) ?? [],
      }}
      onClose={onClose}
    />
  )
}

function ClassFormFields({ classId, defaults, onClose }: { classId?: number; defaults: ClassForm; onClose: () => void }) {
  const { user } = useAuth()
  const choosesInstitute = isSuperAdmin(user)
  const isEditing = classId !== undefined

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
  const institutes = useInstituteOptions(choosesInstitute)
  // Admins get their own institute's sections; a super admin's wait for an institute.
  const sections = useInstituteSectionOptions(instituteId, !choosesInstitute || instituteId !== undefined)

  const instituteOptions = useMemo(() => toOptions(institutes.data), [institutes.data])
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
      size="lg"
      title={isEditing ? 'Edit class' : 'Add class'}
      onClose={close}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="class-form" loading={isSubmitting}>
            {isEditing ? 'Save changes' : 'Add class'}
          </Button>
        </>
      }
    >
      <form id="class-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label="Institute" htmlFor="class-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <Combobox
                  id="class-institute"
                  ref={field.ref}
                  options={instituteOptions}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value)
                    // Sections belong to one institute, so a new institute clears them.
                    setValue('sectionIds', [])
                  }}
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

        <FormField label="Name" htmlFor="class-name" error={errors.name?.message} required hint="For example: Grade 5, Class 9 or O Level.">
          <Input id="class-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <FormField
          label="Sections"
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
                placeholder="Search sections"
                emptyMessage={sectionOptions?.length === 0 ? 'No sections yet. Add one on the Sections page.' : 'No sections match'}
                invalid={!!errors.sectionIds}
              />
            )}
          />
        </FormField>
      </form>
    </Dialog>
  )
}
