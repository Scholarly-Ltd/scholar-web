import { useNavigate } from 'react-router'
import { PAGE_TITLES } from '@/constants/labels'
import { StudentAdmissionForm } from '@/features/students'
import { PageHeader } from '@/layouts/components/PageHeader'
import { ROUTES } from '@/routes/paths'

export function StudentRegistrationPage() {
  const navigate = useNavigate()

  return (
    <>
      <PageHeader title={PAGE_TITLES.registerStudent} />
      <StudentAdmissionForm onSaved={() => navigate(ROUTES.students)} onCancel={() => navigate(ROUTES.students)} />
    </>
  )
}
