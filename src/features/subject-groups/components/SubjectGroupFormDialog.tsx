import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox, MultiCombobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input, Textarea } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { isSuperAdmin } from '@/features/auth'
import { toOptions, useClassOptions, useInstituteOptions, useSectionOptions, useSubjectOptions } from '@/features/lookups'
import { useAuth } from '@/hooks/useAuth'
import { applyFieldErrors } from '@/services/api-error'
import { useSaveSubjectGroup, useSubjectGroup } from '../hooks/useSubjectGroupMutations'

/**
 * The API requires the sections to be the class's own and the subjects to be its institute's,
 * so each choice narrows the next: institute -> class -> sections, institute -> subjects.
 */
function subjectGroupSchema(choosesInstitute: boolean) {
  return z.object({
    name: z.string().trim().min(1, 'Group name is required.').max(100, 'Use 100 characters or fewer.'),
    description: z.string().max(500, 'Use 500 characters or fewer.'),
    instituteId: choosesInstitute ? z.string().min(1, 'Select an institute.') : z.string(),
    classId: z.string().min(1, 'Select a class.'),
    sectionIds: z.array(z.string()).min(1, 'Select at least one section.'),
    subjectIds: z.array(z.string()).min(1, 'Select at least one subject.'),
  })
}

type SubjectGroupForm = z.infer<ReturnType<typeof subjectGroupSchema>>

interface SubjectGroupFormDialogProps {
  /**
   * The group to edit; leave it out to add one.
   */
  groupId?: number
  onClose: () => void
}

export function SubjectGroupFormDialog({ groupId, onClose }: SubjectGroupFormDialogProps) {
  const existing = useSubjectGroup(groupId)

  if (groupId !== undefined && !existing.data) {
    return <LoadingDialog title="Edit subject group" error={existing.error} onClose={onClose} />
  }

  const group = existing.data

  return (
    <SubjectGroupFormFields
      groupId={groupId}
      defaults={{
        name: group?.name ?? '',
        description: group?.description ?? '',
        instituteId: group ? String(group.instituteId) : '',
        classId: group ? String(group.classId) : '',
        sectionIds: group?.sectionIds?.map(String) ?? [],
        subjectIds: group?.subjectIds?.map(String) ?? [],
      }}
      onClose={onClose}
    />
  )
}

function SubjectGroupFormFields({ groupId, defaults, onClose }: { groupId?: number; defaults: SubjectGroupForm; onClose: () => void }) {
  const { user } = useAuth()
  const choosesInstitute = isSuperAdmin(user)
  const isEditing = groupId !== undefined

  const saveGroup = useSaveSubjectGroup()

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SubjectGroupForm>({ resolver: zodResolver(subjectGroupSchema(choosesInstitute)), defaultValues: defaults })

  const instituteId = Number(useWatch({ control, name: 'instituteId' })) || undefined
  const classId = Number(useWatch({ control, name: 'classId' })) || undefined
  const instituteReady = !choosesInstitute || instituteId !== undefined

  const institutes = useInstituteOptions(choosesInstitute)
  const classes = useClassOptions(choosesInstitute ? instituteId : undefined, instituteReady)
  const sections = useSectionOptions(classId, classId !== undefined)
  const subjects = useSubjectOptions(choosesInstitute ? instituteId : undefined, instituteReady)

  const instituteOptions = useMemo(() => toOptions(institutes.data), [institutes.data])
  const classOptions = useMemo(() => toOptions(classes.data), [classes.data])
  const sectionOptions = useMemo(() => toOptions(sections.data), [sections.data])
  const subjectOptions = useMemo(() => toOptions(subjects.data), [subjects.data])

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
        description: values.description.trim() || null,
        classId: Number(values.classId),
        sectionIds: values.sectionIds.map(Number),
        subjectIds: values.subjectIds.map(Number),
        instituteId: choosesInstitute ? Number(values.instituteId) : null,
      })
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['name', 'description', 'classId', 'sectionIds', 'subjectIds', 'instituteId'])) {
        toast.error(error)
      }
    }
  })

  return (
    <Dialog
      open
      size="lg"
      title={isEditing ? 'Edit subject group' : 'Add subject group'}
      onClose={close}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="subject-group-form" loading={isSubmitting}>
            {isEditing ? 'Save changes' : 'Add subject group'}
          </Button>
        </>
      }
    >
      <form id="subject-group-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label="Institute" htmlFor="group-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <Combobox
                  id="group-institute"
                  ref={field.ref}
                  options={instituteOptions}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value)
                    // Classes, sections and subjects all belong to the institute.
                    setValue('classId', '')
                    setValue('sectionIds', [])
                    setValue('subjectIds', [])
                  }}
                  onBlur={field.onBlur}
                  loading={institutes.isPending}
                  placeholder="Search institute"
                  invalid={!!errors.instituteId}
                />
              )}
            />
          </FormField>
        )}

        <FormField label="Name" htmlFor="group-name" error={errors.name?.message} required>
          <Input id="group-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <FormField label="Class" htmlFor="group-class" error={errors.classId?.message} required>
          <Controller
            control={control}
            name="classId"
            render={({ field }) => (
              <Combobox
                id="group-class"
                ref={field.ref}
                options={classOptions}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  // Sections must be the class's own.
                  setValue('sectionIds', [])
                }}
                onBlur={field.onBlur}
                disabled={!instituteReady}
                loading={instituteReady && classes.isPending}
                placeholder="Search class"
                emptyMessage="No classes match"
                invalid={!!errors.classId}
              />
            )}
          />
        </FormField>

        <FormField
          label="Sections"
          htmlFor="group-sections"
          error={errors.sectionIds?.message}
          required
          hint={classId === undefined ? 'Select a class first.' : undefined}
        >
          <Controller
            control={control}
            name="sectionIds"
            render={({ field }) => (
              <MultiCombobox
                id="group-sections"
                ref={field.ref}
                options={sectionOptions}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                disabled={classId === undefined}
                loading={classId !== undefined && sections.isPending}
                placeholder="Search sections"
                emptyMessage={sectionOptions?.length === 0 ? 'This class has no sections.' : 'No sections match'}
                invalid={!!errors.sectionIds}
              />
            )}
          />
        </FormField>

        <FormField label="Subjects" htmlFor="group-subjects" error={errors.subjectIds?.message} required>
          <Controller
            control={control}
            name="subjectIds"
            render={({ field }) => (
              <MultiCombobox
                id="group-subjects"
                ref={field.ref}
                options={subjectOptions}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                disabled={!instituteReady}
                loading={instituteReady && subjects.isPending}
                placeholder="Search subjects"
                emptyMessage="No subjects match"
                invalid={!!errors.subjectIds}
              />
            )}
          />
        </FormField>

        <FormField label="Description" htmlFor="group-description" error={errors.description?.message}>
          <Textarea id="group-description" invalid={!!errors.description} {...register('description')} />
        </FormField>
      </form>
    </Dialog>
  )
}
