import { useNavigate } from 'react-router'
import { StudentAdmissionForm } from '@/features/students'
import { PageHeader } from '@/layouts/components/PageHeader'
import { ROUTES } from '@/routes/paths'

export function StudentRegistrationPage() {
  const navigate = useNavigate()

  return (
    <>
      <PageHeader title="Register student" />
      <StudentAdmissionForm onSaved={() => navigate(ROUTES.students)} onCancel={() => navigate(ROUTES.students)} />
    </>
  )
}
