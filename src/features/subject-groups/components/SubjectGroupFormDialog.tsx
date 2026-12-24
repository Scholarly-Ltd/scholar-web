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
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import {
  ACTION_LABELS,
  ENTITIES,
  FIELD_HINTS,
  FIELD_LABELS,
  formDialogLabels,
  NO_MATCH_MESSAGES,
  SEARCH_PLACEHOLDERS,
} from '@/constants/labels'
import { InstituteCombobox, toOptions, useClassOptions, useSectionOptions, useSubjectOptions } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { applyFieldErrors } from '@/services/api-error'
import { instituteIdField, optionalText, requiredText } from '@/utils/validation'
import { useSaveSubjectGroup, useSubjectGroup } from '../hooks/useSubjectGroupMutations'

/**
 * The API requires the sections to be the class's own and the subjects to be its institute's,
 * so each choice narrows the next: institute -> class -> sections, institute -> subjects.
 */
function subjectGroupSchema(choosesInstitute: boolean) {
  return z.object({
    name: requiredText('Group name is required.', 100),
    description: optionalText(500),
    instituteId: instituteIdField(choosesInstitute),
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

  const group = existing.data

  return (
    <LoadingDialog
      loading={groupId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.subjectGroup)}
      error={existing.error}
      onClose={onClose}
    >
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
    </LoadingDialog>
  )
}

function SubjectGroupFormFields({ groupId, defaults, onClose }: { groupId?: number; defaults: SubjectGroupForm; onClose: () => void }) {
  const { seesAllInstitutes } = usePermissions()
  const choosesInstitute = seesAllInstitutes
  const isEditing = groupId !== undefined
  const labels = formDialogLabels(ENTITIES.subjectGroup, isEditing)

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

  const classes = useClassOptions(choosesInstitute ? instituteId : undefined, instituteReady)
  const sections = useSectionOptions(classId, classId !== undefined)
  const subjects = useSubjectOptions(choosesInstitute ? instituteId : undefined, instituteReady)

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
      size={DIALOG_SIZES.lg}
      title={labels.title}
      onClose={close}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={close} disabled={isSubmitting}>
            {ACTION_LABELS.cancel}
          </Button>
          <Button type="submit" form="subject-group-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="subject-group-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label={FIELD_LABELS.institute} htmlFor="group-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <InstituteCombobox
                  id="group-institute"
                  ref={field.ref}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value)
                    // Classes, sections and subjects all belong to the institute.
                    setValue('classId', '')
                    setValue('sectionIds', [])
                    setValue('subjectIds', [])
                  }}
                  onBlur={field.onBlur}
                  invalid={!!errors.instituteId}
                />
              )}
            />
          </FormField>
        )}

        <FormField label={FIELD_LABELS.name} htmlFor="group-name" error={errors.name?.message} required>
          <Input id="group-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <FormField label={FIELD_LABELS.class} htmlFor="group-class" error={errors.classId?.message} required>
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
                placeholder={SEARCH_PLACEHOLDERS.class}
                emptyMessage={NO_MATCH_MESSAGES.classes}
                invalid={!!errors.classId}
              />
            )}
          />
        </FormField>

        <FormField
          label={FIELD_LABELS.sections}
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
                placeholder={SEARCH_PLACEHOLDERS.sections}
                emptyMessage={sectionOptions?.length === 0 ? FIELD_HINTS.classHasNoSections : NO_MATCH_MESSAGES.sections}
                invalid={!!errors.sectionIds}
              />
            )}
          />
        </FormField>

        <FormField label={FIELD_LABELS.subjects} htmlFor="group-subjects" error={errors.subjectIds?.message} required>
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
                emptyMessage={NO_MATCH_MESSAGES.subjects}
                invalid={!!errors.subjectIds}
              />
            )}
          />
        </FormField>

        <FormField label={FIELD_LABELS.description} htmlFor="group-description" error={errors.description?.message}>
          <Textarea id="group-description" invalid={!!errors.description} {...register('description')} />
        </FormField>
      </form>
    </Dialog>
  )
}
