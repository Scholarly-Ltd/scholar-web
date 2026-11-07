import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/useAuth'

const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

type LoginFormValues = z.infer<typeof loginSchema>

// One toast for a failed sign-in, replaced on each new failure rather than stacked.
const LOGIN_ERROR_TOAST = 'login-error'

export function LoginForm() {
  const { login } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  const onSubmit = handleSubmit(async ({ email, password }) => {
    toast.dismiss(LOGIN_ERROR_TOAST)

    // On success GuestOnly redirects to the page the user was heading for.
    try {
      await login(email, password)
    } catch (caught) {
      toast.error(caught, { id: LOGIN_ERROR_TOAST })
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <FormField label="Email" htmlFor="email" error={errors.email?.message}>
        {/* Signing in is the page's only task and the field comes right after its heading, so starting there skips nothing. */}
        {/* oxlint-disable-next-line jsx-a11y/no-autofocus */}
        <Input id="email" type="email" autoComplete="email" autoFocus invalid={!!errors.email} {...register('email')} />
      </FormField>

      <FormField label="Password" htmlFor="password" error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          invalid={!!errors.password}
          {...register('password')}
        />
      </FormField>

      <Button type="submit" loading={isSubmitting} className="w-full">
        Sign in
      </Button>
    </form>
  )
}
