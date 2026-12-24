import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Combobox, MultiCombobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels, NO_MATCH_MESSAGES, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import { toOptions, useClassOptions, useInstituteSectionOptions, useSectionOptions } from '@/features/lookups'
import { applyFieldErrors } from '@/services/api-error'
import { academicSessions } from '@/utils/sessions'
import { optionalText, requiredText } from '@/utils/validation'
import { EXAM_LABELS } from '../constants'
import { useExam, useSaveExam } from '../hooks/useExams'
import type { Exam } from '../types/examGroup.types'

// The API's SaveExamRequest rules; field names match its (case-insensitive) error keys.
const examSchema = z.object({
  name: requiredText('Exam name is required.', 100),
  session: optionalText(50),
  classId: z.string(),
  sectionIds: z.array(z.string()),
  noOfFailedSubjects: z.string().refine((value) => /^\d+$/.test(value) && Number(value) <= 100, 'Enter 0 to 100.'),
  publish: z.boolean(),
  publishResult: z.boolean(),
  description: optionalText(500),
})

type ExamFormValues = z.infer<typeof examSchema>

interface ExamFormDialogProps {
  examGroupId: number
  instituteId: number
  /**
   * The exam to edit; leave it out to add one to the group.
   */
  examId?: number
  onClose: () => void
}

export function ExamFormDialog({ examGroupId, instituteId, examId, onClose }: ExamFormDialogProps) {
  const existing = useExam(examId)

  return (
    <LoadingDialog
      loading={examId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.exam)}
      error={existing.error}
      onClose={onClose}
    >
      <ExamFormFields examGroupId={examGroupId} instituteId={instituteId} exam={existing.data} onClose={onClose} />
    </LoadingDialog>
  )
}

interface ExamFormFieldsProps {
  examGroupId: number
  instituteId: number
  exam: Exam | undefined
  onClose: () => void
}

/**
 * The class is optional; sections are the class's when one is chosen, otherwise any of the
 * group's institute.
 */
function ExamFormFields({ examGroupId, instituteId, exam, onClose }: ExamFormFieldsProps) {
  const isEditing = exam !== undefined
  const labels = formDialogLabels(ENTITIES.exam, isEditing)
  const saveExam = useSaveExam(examGroupId)

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ExamFormValues>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      name: exam?.name ?? '',
      session: exam ? (exam.session ?? '') : academicSessions()[1],
      classId: exam?.classId ? String(exam.classId) : '',
      sectionIds: exam?.sectionIds?.map(String) ?? [],
      noOfFailedSubjects: String(exam?.noOfFailedSubjects ?? 0),
      publish: exam?.publish ?? false,
      publishResult: exam?.publishResult ?? false,
      description: exam?.description ?? '',
    },
  })

  const classId = Number(useWatch({ control, name: 'classId' })) || undefined

  const classes = useClassOptions(instituteId)
  const classSections = useSectionOptions(classId, classId !== undefined)
  const instituteSections = useInstituteSectionOptions(instituteId, classId === undefined)
  const sections = classId === undefined ? instituteSections : classSections

  const classOptions = useMemo(() => toOptions(classes.data), [classes.data])
  const sectionOptions = useMemo(() => toOptions(sections.data), [sections.data])
  // An older exam's session may be outside this year's choices; keep it selectable.
  const sessions = [...new Set([...academicSessions(), ...(exam?.session ? [exam.session] : [])])]

  // Closing mid-save would lose the outcome, so the dialog waits for it.
  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveExam.mutateAsync({
        id: exam?.id,
        body: {
          name: values.name,
          session: values.session || null,
          classId: values.classId ? Number(values.classId) : null,
          sectionIds: values.sectionIds.map(Number),
          noOfFailedSubjects: Number(values.noOfFailedSubjects),
          publish: values.publish,
          publishResult: values.publishResult,
          description: values.description.trim() || null,
        },
      })
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['name', 'session', 'classId', 'sectionIds', 'noOfFailedSubjects', 'description'])) {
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
          <Button type="submit" form="exam-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="exam-form" onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField
          label={FIELD_LABELS.name}
          htmlFor="exam-name"
          error={errors.name?.message}
          required
          hint="For example: Mathematics mid-term."
        >
          <Input id="exam-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={EXAM_LABELS.session} htmlFor="exam-session" error={errors.session?.message}>
            <Select id="exam-session" invalid={!!errors.session} {...register('session')}>
              <option value="">{ACTION_LABELS.select}</option>
              {sessions.map((session) => (
                <option key={session} value={session}>
                  {session}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label={EXAM_LABELS.failedSubjects} htmlFor="exam-failed" error={errors.noOfFailedSubjects?.message}>
            <Input
              id="exam-failed"
              type="number"
              inputMode="numeric"
              min="0"
              max="100"
              invalid={!!errors.noOfFailedSubjects}
              {...register('noOfFailedSubjects')}
            />
          </FormField>
        </div>

        <FormField label={FIELD_LABELS.class} htmlFor="exam-class" error={errors.classId?.message} hint="Optional.">
          <Controller
            control={control}
            name="classId"
            render={({ field }) => (
              <Combobox
                id="exam-class"
                ref={field.ref}
                options={classOptions}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  // The section list changes with the class.
                  setValue('sectionIds', [])
                }}
                onBlur={field.onBlur}
                loading={classes.isPending}
                placeholder={SEARCH_PLACEHOLDERS.class}
                emptyMessage={NO_MATCH_MESSAGES.classes}
                invalid={!!errors.classId}
              />
            )}
          />
        </FormField>

        <FormField
          label={FIELD_LABELS.sections}
          htmlFor="exam-sections"
          error={errors.sectionIds?.message}
          hint={classId === undefined ? "Any of the institute's sections." : "The class's sections."}
        >
          <Controller
            control={control}
            name="sectionIds"
            render={({ field }) => (
              <MultiCombobox
                id="exam-sections"
                ref={field.ref}
                options={sectionOptions}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                loading={sections.isPending}
                placeholder={SEARCH_PLACEHOLDERS.sections}
                emptyMessage={sectionOptions?.length === 0 ? 'No sections.' : NO_MATCH_MESSAGES.sections}
                invalid={!!errors.sectionIds}
              />
            )}
          />
        </FormField>

        <FormField label={FIELD_LABELS.description} htmlFor="exam-description" error={errors.description?.message}>
          <Textarea id="exam-description" rows={2} invalid={!!errors.description} {...register('description')} />
        </FormField>

        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
            <Checkbox {...register('publish')} />
            {EXAM_LABELS.publish}
          </label>
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
            <Checkbox {...register('publishResult')} />
            {EXAM_LABELS.publishResult}
          </label>
        </div>
      </form>
    </Dialog>
  )
}
