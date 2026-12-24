import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input, Select } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels } from '@/constants/labels'
import { InstituteCombobox } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { applyFieldErrors } from '@/services/api-error'
import { instituteIdField, requiredText } from '@/utils/validation'
import { useSaveSubject, useSubject } from '../hooks/useSubjectMutations'
import { SUBJECT_TYPES } from '../types/subject.types'

function subjectSchema(choosesInstitute: boolean) {
  return z.object({
    name: requiredText('Subject name is required.', 100),
    code: requiredText('Subject code is required.', 30),
    type: z.enum(SUBJECT_TYPES),
    instituteId: instituteIdField(choosesInstitute),
  })
}

type SubjectForm = z.infer<ReturnType<typeof subjectSchema>>

interface SubjectFormDialogProps {
  /**
   * The subject to edit; leave it out to add one.
   */
  subjectId?: number
  onClose: () => void
}

export function SubjectFormDialog({ subjectId, onClose }: SubjectFormDialogProps) {
  const existing = useSubject(subjectId)

  const subject = existing.data

  return (
    <LoadingDialog
      loading={subjectId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.subject)}
      error={existing.error}
      onClose={onClose}
    >
      <SubjectFormFields
        subjectId={subjectId}
        defaults={{
          name: subject?.name ?? '',
          code: subject?.code ?? '',
          type: subject?.type ?? SUBJECT_TYPES[0],
          instituteId: subject ? String(subject.instituteId) : '',
        }}
        onClose={onClose}
      />
    </LoadingDialog>
  )
}

function SubjectFormFields({ subjectId, defaults, onClose }: { subjectId?: number; defaults: SubjectForm; onClose: () => void }) {
  const { seesAllInstitutes } = usePermissions()
  const choosesInstitute = seesAllInstitutes
  const isEditing = subjectId !== undefined
  const labels = formDialogLabels(ENTITIES.subject, isEditing)

  const saveSubject = useSaveSubject()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SubjectForm>({ resolver: zodResolver(subjectSchema(choosesInstitute)), defaultValues: defaults })

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async ({ name, code, type, instituteId }) => {
    try {
      await saveSubject.mutateAsync({
        id: subjectId ?? null,
        name,
        code,
        type,
        instituteId: choosesInstitute ? Number(instituteId) : null,
      })
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['name', 'code', 'type', 'instituteId'])) {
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
          <Button type="submit" form="subject-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="subject-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label={FIELD_LABELS.institute} htmlFor="subject-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <InstituteCombobox
                  id="subject-institute"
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

        <FormField label={FIELD_LABELS.name} htmlFor="subject-name" error={errors.name?.message} required>
          <Input id="subject-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={FIELD_LABELS.code} htmlFor="subject-code" error={errors.code?.message} required hint="For example: MATH-9.">
            <Input id="subject-code" autoComplete="off" invalid={!!errors.code} {...register('code')} />
          </FormField>

          <FormField label={FIELD_LABELS.type} htmlFor="subject-type" error={errors.type?.message}>
            <Select id="subject-type" {...register('type')}>
              {SUBJECT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </form>
    </Dialog>
  )
}
