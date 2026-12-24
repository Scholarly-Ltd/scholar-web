import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels } from '@/constants/labels'
import { InstituteCombobox } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { applyFieldErrors } from '@/services/api-error'
import { toApiDateTime, toDateInputValue } from '@/utils/dates'
import { instituteIdField, requiredText } from '@/utils/validation'
import { useSaveTestGroup, useTestGroup } from '../hooks/useTestGroupMutations'

function testGroupSchema(choosesInstitute: boolean) {
  return z.object({
    name: requiredText('Name is required.', 100),
    date: z.string(),
    instituteId: instituteIdField(choosesInstitute),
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

  const group = existing.data

  return (
    <LoadingDialog
      loading={groupId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.testGroup)}
      error={existing.error}
      onClose={onClose}
    >
      <TestGroupFormFields
        groupId={groupId}
        defaults={{
          name: group?.name ?? '',
          date: toDateInputValue(group?.date),
          instituteId: group ? String(group.instituteId) : '',
        }}
        onClose={onClose}
      />
    </LoadingDialog>
  )
}

function TestGroupFormFields({ groupId, defaults, onClose }: { groupId?: number; defaults: TestGroupForm; onClose: () => void }) {
  const { seesAllInstitutes } = usePermissions()
  const choosesInstitute = seesAllInstitutes
  const isEditing = groupId !== undefined
  const labels = formDialogLabels(ENTITIES.testGroup, isEditing)

  const saveGroup = useSaveTestGroup()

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
      size={DIALOG_SIZES.lg}
      title={labels.title}
      onClose={close}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={close} disabled={isSubmitting}>
            {ACTION_LABELS.cancel}
          </Button>
          <Button type="submit" form="test-group-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="test-group-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label={FIELD_LABELS.institute} htmlFor="test-group-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <InstituteCombobox
                  id="test-group-institute"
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

        <FormField label={FIELD_LABELS.name} htmlFor="test-group-name" error={errors.name?.message} required>
          <Input id="test-group-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <FormField label={FIELD_LABELS.date} htmlFor="test-group-date" error={errors.date?.message}>
          <Input id="test-group-date" type="date" invalid={!!errors.date} {...register('date')} />
        </FormField>
      </form>
    </Dialog>
  )
}
