import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FileInput } from '@/components/ui/FileInput'
import { FormField } from '@/components/ui/FormField'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels } from '@/constants/labels'
import { ROLE_LABELS, Roles } from '@/constants/roles'
import { applyFieldErrors } from '@/services/api-error'
import { checkFile, FILE_RULES } from '@/utils/files'
import { optionalText, requiredEmail, requiredText } from '@/utils/validation'
import { useInstitute, useSaveInstitute } from '../hooks/useInstituteMutations'

// Every role the API accepts. Only super admins open this form, so a super admin may create another.
const ROLE_OPTIONS = Object.values(Roles)

// A new admin account needs a password; when editing, an empty one keeps the current password.
function instituteSchema(isEditing: boolean) {
  return z.object({
    instituteName: requiredText('Institute name is required.', 200),
    instituteAddress: optionalText(500),
    fullName: requiredText('Full name is required.', 100),
    email: requiredEmail(),
    password: isEditing ? z.string() : z.string().min(1, 'Password is required.'),
    role: z.string().min(1, 'Please select a role.'),
    logo: z
      .instanceof(File)
      .nullable()
      .superRefine((file, ctx) => {
        const problem = checkFile(file, FILE_RULES.image)

        if (problem) {
          ctx.addIssue({ code: 'custom', message: problem })
        }
      }),
  })
}

type InstituteForm = z.infer<ReturnType<typeof instituteSchema>>

interface InstituteFormDialogProps {
  /**
   * The institute to edit; leave it out to add one.
   */
  instituteId?: number
  onClose: () => void
}

export function InstituteFormDialog({ instituteId, onClose }: InstituteFormDialogProps) {
  const existing = useInstitute(instituteId)

  const institute = existing.data

  return (
    <LoadingDialog
      loading={instituteId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.institute)}
      error={existing.error}
      onClose={onClose}
    >
      <InstituteFormFields
        instituteId={instituteId}
        currentLogo={institute?.logoUrl ?? null}
        defaults={{
          instituteName: institute?.name ?? '',
          instituteAddress: institute?.address ?? '',
          fullName: institute?.adminFullName ?? '',
          email: institute?.adminEmail ?? '',
          password: '',
          role: institute?.adminRole ?? Roles.InstituteAdmin,
          logo: null,
        }}
        onClose={onClose}
      />
    </LoadingDialog>
  )
}

interface InstituteFormFieldsProps {
  instituteId?: number
  currentLogo: string | null
  defaults: InstituteForm
  onClose: () => void
}

function InstituteFormFields({ instituteId, currentLogo, defaults, onClose }: InstituteFormFieldsProps) {
  const isEditing = instituteId !== undefined
  const labels = formDialogLabels(ENTITIES.institute, isEditing)
  const saveInstitute = useSaveInstitute()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InstituteForm>({ resolver: zodResolver(instituteSchema(isEditing)), defaultValues: defaults })

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveInstitute.mutateAsync({
        fields: {
          Id: instituteId,
          InstituteName: values.instituteName,
          InstituteAddress: values.instituteAddress.trim(),
          FullName: values.fullName,
          Email: values.email,
          // Left empty on an edit, the admin keeps their current password.
          Password: values.password || undefined,
          Role: values.role,
        },
        logo: values.logo,
      })
      onClose()
    } catch (error) {
      const fields = ['instituteName', 'instituteAddress', 'fullName', 'email', 'password', 'role', 'logo'] as const

      if (!applyFieldErrors(error, setError, fields)) {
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
          <Button type="submit" form="institute-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="institute-form" onSubmit={onSubmit} noValidate className="space-y-6">
        <div className="space-y-4">
          <FormField label={FIELD_LABELS.name} htmlFor="institute-name" error={errors.instituteName?.message} required>
            <Input id="institute-name" autoComplete="off" invalid={!!errors.instituteName} {...register('instituteName')} />
          </FormField>

          <FormField label={FIELD_LABELS.address} htmlFor="institute-address" error={errors.instituteAddress?.message}>
            <Textarea id="institute-address" rows={2} invalid={!!errors.instituteAddress} {...register('instituteAddress')} />
          </FormField>

          <FormField
            label="Logo"
            htmlFor="institute-logo"
            error={errors.logo?.message}
            hint={
              isEditing
                ? 'PNG, JPG, WEBP or SVG, up to 2 MB. Leave empty to keep the current logo.'
                : 'Optional. PNG, JPG, WEBP or SVG, up to 2 MB.'
            }
          >
            <div className="flex items-center gap-3">
              {currentLogo && (
                <img src={currentLogo} alt="Current logo" className="size-10 shrink-0 rounded-lg border border-gray-200 object-contain" />
              )}
              <Controller
                control={control}
                name="logo"
                render={({ field }) => (
                  <FileInput
                    id="institute-logo"
                    ref={field.ref}
                    accept={FILE_RULES.image.accept}
                    onFileChange={field.onChange}
                    onBlur={field.onBlur}
                    invalid={!!errors.logo}
                  />
                )}
              />
            </div>
          </FormField>
        </div>

        <fieldset className="space-y-4">
          <legend className="mb-3 text-xs font-medium tracking-wide text-gray-500 uppercase">Admin account</legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={FIELD_LABELS.fullName} htmlFor="institute-admin-name" error={errors.fullName?.message} required>
              <Input id="institute-admin-name" autoComplete="off" invalid={!!errors.fullName} {...register('fullName')} />
            </FormField>

            <FormField label="Role" htmlFor="institute-admin-role" error={errors.role?.message} required>
              <Select id="institute-admin-role" invalid={!!errors.role} {...register('role')}>
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField label={FIELD_LABELS.email} htmlFor="institute-admin-email" error={errors.email?.message} required>
            <Input id="institute-admin-email" type="email" autoComplete="off" invalid={!!errors.email} {...register('email')} />
          </FormField>

          <FormField
            label={isEditing ? 'New password' : FIELD_LABELS.password}
            htmlFor="institute-admin-password"
            error={errors.password?.message}
            required={!isEditing}
            hint={isEditing ? 'Leave empty to keep the current password.' : 'The admin signs in with this email and password.'}
          >
            <Input
              id="institute-admin-password"
              type="password"
              autoComplete="new-password"
              invalid={!!errors.password}
              {...register('password')}
            />
          </FormField>
        </fieldset>
      </form>
    </Dialog>
  )
}
