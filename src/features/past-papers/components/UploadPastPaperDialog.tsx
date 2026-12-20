import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FileInput } from '@/components/ui/FileInput'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS } from '@/components/ui/variants'
import { ACTION_LABELS } from '@/constants/labels'
import { applyFieldErrors } from '@/services/api-error'
import { checkFile, FILE_RULES } from '@/utils/files'
import { requiredText } from '@/utils/validation'
import { useUploadPastPaper } from '../hooks/usePastPapers'

const MIN_YEAR = 1900
const MAX_YEAR = 2100
// Most uploads are this year's papers; read once, when the module loads.
const CURRENT_YEAR = String(new Date().getFullYear())

const uploadSchema = z.object({
  title: requiredText('Title is required.', 200),
  year: z.string().refine((value) => {
    const year = Number(value)
    return value === '' || (Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR)
  }, `Enter a year between ${MIN_YEAR} and ${MAX_YEAR}.`),
  file: z
    .instanceof(File, { message: 'Choose a PDF file to upload.' })
    .nullable()
    .superRefine((file, ctx) => {
      if (!file) {
        ctx.addIssue({ code: 'custom', message: 'Choose a PDF file to upload.' })
        return
      }

      const problem = checkFile(file, FILE_RULES.pdf)

      if (problem) {
        ctx.addIssue({ code: 'custom', message: problem })
      }
    }),
})

type UploadForm = z.infer<typeof uploadSchema>

interface UploadPastPaperDialogProps {
  examBoard: { id: number; name: string }
  gradeName: string
  subject: { curriculumId: number; subjectName: string }
  onClose: () => void
}

/**
 * Uploads a past paper (PDF) for the board, grade and subject being browsed. Super admins only.
 */
export function UploadPastPaperDialog({ examBoard, gradeName, subject, onClose }: UploadPastPaperDialogProps) {
  const uploadPaper = useUploadPastPaper()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UploadForm>({
    resolver: zodResolver(uploadSchema),
    defaultValues: { title: '', year: CURRENT_YEAR, file: null },
  })

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await uploadPaper.mutateAsync({
        fields: {
          ExamBoardId: examBoard.id,
          CurriculumId: subject.curriculumId,
          Title: values.title.trim(),
          Year: values.year === '' ? undefined : Number(values.year),
        },
        file: values.file!,
      })
      toast.success('Past paper uploaded.')
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['title', 'year', 'file'] as const)) {
        toast.error(error)
      }
    }
  })

  return (
    <Dialog
      open
      title="Upload past paper"
      onClose={close}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={close} disabled={isSubmitting}>
            {ACTION_LABELS.cancel}
          </Button>
          <Button type="submit" form="upload-past-paper-form" loading={isSubmitting}>
            Upload
          </Button>
        </>
      }
    >
      <form id="upload-past-paper-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {/* Where the paper will be filed: the board, grade and subject being browsed. */}
        <dl className="grid grid-cols-3 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm">
          <div className="min-w-0">
            <dt className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Board</dt>
            <dd className="truncate font-medium text-gray-900">{examBoard.name}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Grade</dt>
            <dd className="truncate font-medium text-gray-900">{gradeName}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Subject</dt>
            <dd className="truncate font-medium text-gray-900">{subject.subjectName}</dd>
          </div>
        </dl>

        <FormField
          label="Title"
          htmlFor="past-paper-title"
          error={errors.title?.message}
          required
          hint={`For example: ${subject.subjectName} 2024 1st Annual - Group 1`}
        >
          <Input id="past-paper-title" autoComplete="off" invalid={!!errors.title} {...register('title')} />
        </FormField>

        <FormField label="Year" htmlFor="past-paper-year" error={errors.year?.message}>
          <Input
            id="past-paper-year"
            type="number"
            inputMode="numeric"
            min={MIN_YEAR}
            max={MAX_YEAR}
            invalid={!!errors.year}
            {...register('year')}
          />
        </FormField>

        <FormField label="PDF file" htmlFor="past-paper-file" error={errors.file?.message} required hint="PDF only, up to 10 MB.">
          <Controller
            control={control}
            name="file"
            render={({ field }) => (
              <FileInput
                id="past-paper-file"
                ref={field.ref}
                accept={FILE_RULES.pdf.accept}
                onFileChange={field.onChange}
                onBlur={field.onBlur}
                invalid={!!errors.file}
              />
            )}
          />
        </FormField>
      </form>
    </Dialog>
  )
}
