import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input, Select } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { isSuperAdmin } from '@/features/auth'
import { toOptions, useInstituteOptions } from '@/features/lookups'
import { useAuth } from '@/hooks/useAuth'
import { applyFieldErrors } from '@/services/api-error'
import { useSaveSubject, useSubject } from '../hooks/useSubjectMutations'
import { SUBJECT_TYPES } from '../types/subject.types'

function subjectSchema(choosesInstitute: boolean) {
  return z.object({
    name: z.string().trim().min(1, 'Subject name is required.').max(100, 'Use 100 characters or fewer.'),
    code: z.string().trim().min(1, 'Subject code is required.').max(30, 'Use 30 characters or fewer.'),
    type: z.enum(SUBJECT_TYPES),
    instituteId: choosesInstitute ? z.string().min(1, 'Select an institute.') : z.string(),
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

  if (subjectId !== undefined && !existing.data) {
    return <LoadingDialog title="Edit subject" error={existing.error} onClose={onClose} />
  }

  const subject = existing.data

  return (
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
  )
}

function SubjectFormFields({ subjectId, defaults, onClose }: { subjectId?: number; defaults: SubjectForm; onClose: () => void }) {
  const { user } = useAuth()
  const choosesInstitute = isSuperAdmin(user)
  const isEditing = subjectId !== undefined

  const saveSubject = useSaveSubject()
  const institutes = useInstituteOptions(choosesInstitute)
  const instituteOptions = useMemo(() => toOptions(institutes.data), [institutes.data])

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
      size="lg"
      title={isEditing ? 'Edit subject' : 'Add subject'}
      onClose={close}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="subject-form" loading={isSubmitting}>
            {isEditing ? 'Save changes' : 'Add subject'}
          </Button>
        </>
      }
    >
      <form id="subject-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label="Institute" htmlFor="subject-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <Combobox
                  id="subject-institute"
                  ref={field.ref}
                  options={instituteOptions}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  loading={institutes.isPending}
                  placeholder="Search institute"
                  invalid={!!errors.instituteId}
                />
              )}
            />
          </FormField>
        )}

        <FormField label="Name" htmlFor="subject-name" error={errors.name?.message} required>
          <Input id="subject-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Code" htmlFor="subject-code" error={errors.code?.message} required hint="For example: MATH-9.">
            <Input id="subject-code" autoComplete="off" invalid={!!errors.code} {...register('code')} />
          </FormField>

          <FormField label="Type" htmlFor="subject-type" error={errors.type?.message}>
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
