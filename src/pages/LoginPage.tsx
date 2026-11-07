import { GraduationCap } from 'lucide-react'
import { LoginForm } from '@/features/auth'

export function LoginPage() {
  return (
    <>
      <title>Sign in · Scholar</title>
      <div className="mb-8 flex flex-col items-center gap-2 text-center">
        <div className="rounded-xl bg-brand-600 p-2.5 text-white">
          <GraduationCap aria-hidden className="size-7" />
        </div>
        <h1 className="text-2xl font-semibold text-gray-900">Sign in to Scholar</h1>
        <p className="text-sm text-gray-500">Use the email and password your institute gave you.</p>
      </div>

      <LoginForm />
    </>
  )
}
