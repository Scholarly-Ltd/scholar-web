import { zodResolver } from '@hookform/resolvers/zod'
import type { components } from '@/@types/api'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { isSuperAdmin } from '@/features/auth'
import { toOptions, useInstituteOptions } from '@/features/lookups'
import { useAuth } from '@/hooks/useAuth'
import { applyFieldErrors } from '@/services/api-error'
import { toApiDateTime, toDateInputValue } from '@/utils/dates'
import { useExamGroup, useSaveExamGroup } from '../hooks/useExamGroupMutations'
import { EXAM_TYPES } from '../types/examGroup.types'

function examGroupSchema(choosesInstitute: boolean) {
  return z.object({
    name: z.string().trim().min(1, 'Name is required.').max(100, 'Use 100 characters or fewer.'),
    examType: z.enum(EXAM_TYPES),
    date: z.string(),
    description: z.string().max(500, 'Use 500 characters or fewer.'),
    instituteId: choosesInstitute ? z.string().min(1, 'Select an institute.') : z.string(),
  })
}

type ExamGroupForm = z.infer<ReturnType<typeof examGroupSchema>>

interface ExamGroupFormDialogProps {
  /**
   * The group to edit; leave it out to add one.
   */
  groupId?: number
  onClose: () => void
}

export function ExamGroupFormDialog({ groupId, onClose }: ExamGroupFormDialogProps) {
  const existing = useExamGroup(groupId)

  if (groupId !== undefined && !existing.data) {
    return <LoadingDialog title="Edit exam group" error={existing.error} onClose={onClose} />
  }

  const group = existing.data

  return (
    <ExamGroupFormFields
      groupId={groupId}
      // The API has a single term type ("Term") today; keep whatever the group has.
      termType={group?.termType ?? 'Term'}
      defaults={{
        name: group?.name ?? '',
        examType: group?.examType ?? EXAM_TYPES[0],
        date: toDateInputValue(group?.date),
        description: group?.description ?? '',
        instituteId: group ? String(group.instituteId) : '',
      }}
      onClose={onClose}
    />
  )
}

interface ExamGroupFormFieldsProps {
  groupId?: number
  termType: components['schemas']['ExamTermType']
  defaults: ExamGroupForm
  onClose: () => void
}

function ExamGroupFormFields({ groupId, termType, defaults, onClose }: ExamGroupFormFieldsProps) {
  const { user } = useAuth()
  const choosesInstitute = isSuperAdmin(user)
  const isEditing = groupId !== undefined

  const saveGroup = useSaveExamGroup()
  const institutes = useInstituteOptions(choosesInstitute)
  const instituteOptions = useMemo(() => toOptions(institutes.data), [institutes.data])

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ExamGroupForm>({ resolver: zodResolver(examGroupSchema(choosesInstitute)), defaultValues: defaults })

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveGroup.mutateAsync({
        id: groupId ?? null,
        name: values.name,
        examType: values.examType,
        date: toApiDateTime(values.date),
        termType,
        description: values.description.trim() || null,
        instituteId: choosesInstitute ? Number(values.instituteId) : null,
      })
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['name', 'examType', 'date', 'description', 'instituteId'])) {
        toast.error(error)
      }
    }
  })

  return (
    <Dialog
      open
      size="lg"
      title={isEditing ? 'Edit exam group' : 'Add exam group'}
      onClose={close}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="exam-group-form" loading={isSubmitting}>
            {isEditing ? 'Save changes' : 'Add exam group'}
          </Button>
        </>
      }
    >
      <form id="exam-group-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label="Institute" htmlFor="exam-group-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <Combobox
                  id="exam-group-institute"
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

        <FormField label="Name" htmlFor="exam-group-name" error={errors.name?.message} required hint="For example: Mid-term 2026.">
          <Input id="exam-group-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Type" htmlFor="exam-group-type" error={errors.examType?.message}>
            <Select id="exam-group-type" {...register('examType')}>
              {EXAM_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Date" htmlFor="exam-group-date" error={errors.date?.message}>
            <Input id="exam-group-date" type="date" invalid={!!errors.date} {...register('date')} />
          </FormField>
        </div>

        <FormField label="Description" htmlFor="exam-group-description" error={errors.description?.message}>
          <Textarea id="exam-group-description" invalid={!!errors.description} {...register('description')} />
        </FormField>
      </form>
    </Dialog>
  )
}
