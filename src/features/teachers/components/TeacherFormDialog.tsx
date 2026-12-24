import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox, MultiCombobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { BUTTON_SIZES, BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels, NO_MATCH_MESSAGES } from '@/constants/labels'
import { VALIDATION_MESSAGES } from '@/constants/validation'
import { InstituteCombobox, toOptions, useCurriculumSubjectOptions, useGradeOptions } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { applyFieldErrors } from '@/services/api-error'
import { instituteIdField, requiredEmail, requiredText } from '@/utils/validation'
import { useSaveTeacher, useTeacher } from '../hooks/useTeacherMutations'
import type { TeacherDto } from '../types/teacher.types'

// The API's Identity rules: 8+ characters with a lower and upper case letter, a digit and a symbol.
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,}$/

function teacherSchema(choosesInstitute: boolean) {
  return z.object({
    instituteId: instituteIdField(choosesInstitute),
    fullName: requiredText('Full name is required.', 100),
    email: requiredEmail().max(100, VALIDATION_MESSAGES.maxLength(100)),
    // Optional. Left empty: a new teacher is emailed a link to choose one; an edited one keeps theirs.
    password: z
      .string()
      .refine(
        (value) => value === '' || STRONG_PASSWORD.test(value),
        'Use 8+ characters with upper and lower case letters, a number and a symbol.',
      ),
    // One row per subject, with the classes it's taught in; sent as subject/class pairs.
    assignments: z
      .array(
        z.object({
          subjectId: z.string().min(1, 'Select a subject.'),
          gradeIds: z.array(z.string()).min(1, 'Select at least one class.'),
        }),
      )
      .min(1, 'Add at least one subject.'),
  })
}

type TeacherForm = z.infer<ReturnType<typeof teacherSchema>>

const EMPTY_ASSIGNMENT: TeacherForm['assignments'][number] = { subjectId: '', gradeIds: [] }

/**
 * The form's values for a teacher, or a blank form. The API sends one subject/class pair per
 * row; the form groups them into one row per subject.
 */
function toFormValues(teacher: TeacherDto | undefined): TeacherForm {
  const gradesBySubject = new Map<string, string[]>()

  for (const { subjectId, gradeId } of teacher?.assignments ?? []) {
    const grades = gradesBySubject.get(String(subjectId)) ?? []
    gradesBySubject.set(String(subjectId), [...grades, String(gradeId)])
  }

  return {
    instituteId: teacher?.instituteId ? String(teacher.instituteId) : '',
    fullName: teacher?.fullName ?? '',
    email: teacher?.email ?? '',
    password: '',
    assignments:
      gradesBySubject.size > 0 ? Array.from(gradesBySubject, ([subjectId, gradeIds]) => ({ subjectId, gradeIds })) : [EMPTY_ASSIGNMENT],
  }
}

interface TeacherFormDialogProps {
  /**
   * The teacher to edit (their user id); leave it out to add one.
   */
  teacherId?: string
  onClose: () => void
}

/**
 * Adds or edits a teacher: their login, and the subjects and classes they teach.
 */
export function TeacherFormDialog({ teacherId, onClose }: TeacherFormDialogProps) {
  const existing = useTeacher(teacherId)

  return (
    <LoadingDialog
      loading={teacherId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.teacher)}
      error={existing.error}
      onClose={onClose}
    >
      <TeacherFormFields teacherId={teacherId} teacher={existing.data} onClose={onClose} />
    </LoadingDialog>
  )
}

function TeacherFormFields({ teacherId, teacher, onClose }: TeacherFormDialogProps & { teacher: TeacherDto | undefined }) {
  const { seesAllInstitutes } = usePermissions()
  const isEditing = teacherId !== undefined
  const labels = formDialogLabels(ENTITIES.teacher, isEditing)
  // A teacher stays in their institute, so it's chosen only when adding one.
  const choosesInstitute = seesAllInstitutes && !isEditing

  const saveTeacher = useSaveTeacher()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TeacherForm>({ resolver: zodResolver(teacherSchema(choosesInstitute)), defaultValues: toFormValues(teacher) })

  const { fields, append, remove } = useFieldArray({ control, name: 'assignments' })
  const assignments = useWatch({ control, name: 'assignments' })

  const subjects = useCurriculumSubjectOptions()
  const grades = useGradeOptions()

  const subjectOptions = useMemo(() => toOptions(subjects.data), [subjects.data])
  const gradeOptions = useMemo(() => toOptions(grades.data), [grades.data])

  // Each subject once: a row offers only the subjects no other row has taken.
  const subjectOptionsFor = (index: number) => {
    const taken = new Set(assignments.filter((_, other) => other !== index).map((row) => row.subjectId))
    return subjectOptions?.filter((option) => !taken.has(option.value))
  }

  const allSubjectsUsed = subjectOptions !== undefined && fields.length >= subjectOptions.length

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    const body = {
      // Without an id the API adds the teacher; the institute only counts then.
      id: teacherId ?? null,
      instituteId: !isEditing && choosesInstitute ? Number(values.instituteId) : null,
      fullName: values.fullName,
      email: values.email,
      password: values.password || null,
      assignments: values.assignments.flatMap((row) =>
        row.gradeIds.map((gradeId) => ({ subjectId: Number(row.subjectId), gradeId: Number(gradeId) })),
      ),
    }

    try {
      await saveTeacher.mutateAsync(body)

      if (isEditing) {
        toast.success('Teacher updated')
      } else {
        toast.success('Teacher added', {
          description: values.password ? undefined : `We've emailed ${values.email} a link to set their password.`,
        })
      }

      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['instituteId', 'fullName', 'email', 'password', 'assignments'])) {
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
          <Button type="submit" form="teacher-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="teacher-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {isEditing && seesAllInstitutes && teacher?.instituteName && (
          <p className="text-sm text-gray-600">
            Institute: <span className="font-medium text-gray-900">{teacher.instituteName}</span>
          </p>
        )}

        {choosesInstitute && (
          <FormField label={FIELD_LABELS.institute} htmlFor="teacher-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <InstituteCombobox
                  id="teacher-institute"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={FIELD_LABELS.fullName} htmlFor="teacher-name" error={errors.fullName?.message} required>
            <Input id="teacher-name" autoComplete="off" invalid={!!errors.fullName} {...register('fullName')} />
          </FormField>

          <FormField label={FIELD_LABELS.email} htmlFor="teacher-email" error={errors.email?.message} required>
            <Input id="teacher-email" type="email" autoComplete="off" invalid={!!errors.email} {...register('email')} />
          </FormField>
        </div>

        <FormField
          label={FIELD_LABELS.password}
          htmlFor="teacher-password"
          error={errors.password?.message}
          hint={isEditing ? 'Leave empty to keep their current password.' : 'Leave empty to email them a link to choose their own.'}
        >
          <Input id="teacher-password" type="password" autoComplete="new-password" invalid={!!errors.password} {...register('password')} />
        </FormField>

        <fieldset className="space-y-3">
          <legend className="mb-1.5 text-sm font-medium text-gray-700">
            Subjects and classes <span className="text-red-600">*</span>
          </legend>

          {fields.map((row, index) => {
            const rowErrors = errors.assignments?.[index]

            return (
              <div key={row.id} className="flex items-start gap-2">
                <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                  <div>
                    <Controller
                      control={control}
                      name={`assignments.${index}.subjectId`}
                      render={({ field }) => (
                        <Combobox
                          aria-label={`Subject ${index + 1}`}
                          ref={field.ref}
                          options={subjectOptionsFor(index)}
                          value={field.value}
                          onValueChange={field.onChange}
                          onBlur={field.onBlur}
                          loading={subjects.isPending}
                          placeholder={FIELD_LABELS.subject}
                          emptyMessage={NO_MATCH_MESSAGES.subjects}
                          invalid={!!rowErrors?.subjectId}
                        />
                      )}
                    />
                    {rowErrors?.subjectId && <p className="mt-1 text-xs text-red-600">{rowErrors.subjectId.message}</p>}
                  </div>

                  <div>
                    <Controller
                      control={control}
                      name={`assignments.${index}.gradeIds`}
                      render={({ field }) => (
                        <MultiCombobox
                          aria-label={`Classes for subject ${index + 1}`}
                          ref={field.ref}
                          options={gradeOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          onBlur={field.onBlur}
                          loading={grades.isPending}
                          placeholder={FIELD_LABELS.classes}
                          emptyMessage={NO_MATCH_MESSAGES.classes}
                          invalid={!!rowErrors?.gradeIds}
                        />
                      )}
                    />
                    {rowErrors?.gradeIds && <p className="mt-1 text-xs text-red-600">{rowErrors.gradeIds.message}</p>}
                  </div>
                </div>

                <Button
                  variant={BUTTON_VARIANTS.ghost}
                  size={BUTTON_SIZES.icon}
                  aria-label={`Remove subject ${index + 1}`}
                  // A teacher teaches at least one subject.
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                >
                  <Trash2 aria-hidden className="size-4" />
                </Button>
              </div>
            )
          })}

          {errors.assignments?.message && <p className="text-xs text-red-600">{errors.assignments.message}</p>}

          <Button
            variant={BUTTON_VARIANTS.ghost}
            size={BUTTON_SIZES.sm}
            disabled={allSubjectsUsed}
            onClick={() => append(EMPTY_ASSIGNMENT)}
          >
            <Plus aria-hidden className="size-4" />
            {ACTION_LABELS.add(ENTITIES.subject)}
          </Button>
        </fieldset>
      </form>
    </Dialog>
  )
}
