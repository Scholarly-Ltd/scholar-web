import { useNavigate, useParams } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { PageSpinner } from '@/components/ui/Spinner'
import { ACTION_LABELS, ENTITIES } from '@/constants/labels'
import { AddTestForm, useTestGroup } from '@/features/test-groups'
import { PageHeader } from '@/layouts/components/PageHeader'
import { ROUTES } from '@/routes/paths'

export function AddTestPage() {
  const navigate = useNavigate()
  const testGroupId = Number(useParams().testGroupId) || undefined
  const group = useTestGroup(testGroupId)

  const backToList = () => navigate(ROUTES.testGroups)

  if (testGroupId === undefined) {
    return <Alert>Test group not found.</Alert>
  }

  if (!group.data) {
    // A failed load is reported by the query client's toast, with Try again.
    return group.error ? null : <PageSpinner />
  }

  return (
    <>
      <PageHeader title={ACTION_LABELS.add(ENTITIES.test)} backTo={ROUTES.testGroups} />
      <AddTestForm testGroupId={testGroupId} instituteId={group.data.instituteId ?? 0} onDone={backToList} />
    </>
  )
}
