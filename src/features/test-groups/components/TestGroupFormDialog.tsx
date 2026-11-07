import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { isSuperAdmin } from '@/features/auth'
import { toOptions, useInstituteOptions } from '@/features/lookups'
import { useAuth } from '@/hooks/useAuth'
import { applyFieldErrors } from '@/services/api-error'
import { toApiDateTime, toDateInputValue } from '@/utils/dates'
import { useSaveTestGroup, useTestGroup } from '../hooks/useTestGroupMutations'

function testGroupSchema(choosesInstitute: boolean) {
  return z.object({
    name: z.string().trim().min(1, 'Name is required.').max(100, 'Use 100 characters or fewer.'),
    date: z.string(),
    instituteId: choosesInstitute ? z.string().min(1, 'Select an institute.') : z.string(),
  })
}

type TestGroupForm = z.infer<ReturnType<typeof testGroupSchema>>

interface TestGroupFormDialogProps {
  /**
   * The group to edit; leave it out to add one.
   */
  groupId?: number
  onClose: () => void
}

export function TestGroupFormDialog({ groupId, onClose }: TestGroupFormDialogProps) {
  const existing = useTestGroup(groupId)

  if (groupId !== undefined && !existing.data) {
    return <LoadingDialog title="Edit test group" error={existing.error} onClose={onClose} />
  }

  const group = existing.data

  return (
    <TestGroupFormFields
      groupId={groupId}
      defaults={{
        name: group?.name ?? '',
        date: toDateInputValue(group?.date),
        instituteId: group ? String(group.instituteId) : '',
      }}
      onClose={onClose}
    />
  )
}

function TestGroupFormFields({ groupId, defaults, onClose }: { groupId?: number; defaults: TestGroupForm; onClose: () => void }) {
  const { user } = useAuth()
  const choosesInstitute = isSuperAdmin(user)
  const isEditing = groupId !== undefined

  const saveGroup = useSaveTestGroup()
  const institutes = useInstituteOptions(choosesInstitute)
  const instituteOptions = useMemo(() => toOptions(institutes.data), [institutes.data])

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TestGroupForm>({ resolver: zodResolver(testGroupSchema(choosesInstitute)), defaultValues: defaults })

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async ({ name, date, instituteId }) => {
    try {
      await saveGroup.mutateAsync({
        id: groupId ?? null,
        name,
        date: toApiDateTime(date),
        instituteId: choosesInstitute ? Number(instituteId) : null,
      })
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['name', 'date', 'instituteId'])) {
        toast.error(error)
      }
    }
  })

  return (
    <Dialog
      open
      size="lg"
      title={isEditing ? 'Edit test group' : 'Add test group'}
      onClose={close}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="test-group-form" loading={isSubmitting}>
            {isEditing ? 'Save changes' : 'Add test group'}
          </Button>
        </>
      }
    >
      <form id="test-group-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label="Institute" htmlFor="test-group-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <Combobox
                  id="test-group-institute"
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

        <FormField label="Name" htmlFor="test-group-name" error={errors.name?.message} required>
          <Input id="test-group-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <FormField label="Date" htmlFor="test-group-date" error={errors.date?.message}>
          <Input id="test-group-date" type="date" invalid={!!errors.date} {...register('date')} />
        </FormField>
      </form>
    </Dialog>
  )
}
