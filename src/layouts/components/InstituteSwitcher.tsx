import { Building2 } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { matchPath, useLocation, useNavigate } from 'react-router'
import { Combobox } from '@/components/ui/Combobox'
import { A11Y_LABELS, FILTER_LABELS, NO_MATCH_MESSAGES } from '@/constants/labels'
import { toOptions, useInstituteOptions } from '@/features/lookups'
import { useInstituteScope } from '@/hooks/useInstituteScope'
import { usePermissions } from '@/hooks/usePermissions'
import { ROUTES } from '@/routes/paths'

/**
 * Pages about one record, and the list each falls back to: after a switch the record belongs to
 * another institute, so the API won't return it.
 */
const RECORD_PAGES: readonly (readonly [record: string, list: string])[] = [
  [ROUTES.examGroupExams, ROUTES.examGroups],
  [ROUTES.testGroupAddTest, ROUTES.testGroups],
  [ROUTES.paperPreview, ROUTES.papers],
]

/**
 * The super admin's institute picker in the top bar. Choosing one scopes the whole app to it, as
 * if signed in as its admin; clearing it goes back to all institutes. Renders nothing for anyone else.
 */
export function InstituteSwitcher() {
  const { isSuperAdmin } = usePermissions()
  const { instituteId, setInstituteId } = useInstituteScope()
  const institutes = useInstituteOptions(isSuperAdmin)
  const options = useMemo(() => toOptions(institutes.data), [institutes.data])
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // The saved institute was deactivated (or deleted) since it was chosen: back to all institutes.
  useEffect(() => {
    if (instituteId !== null && institutes.data && !institutes.data.some((institute) => institute.id === instituteId)) {
      setInstituteId(null)
    }
  }, [instituteId, institutes.data, setInstituteId])

  if (!isSuperAdmin) {
    return null
  }

  const choose = (value: string) => {
    setInstituteId(Number(value) || null)

    const list = RECORD_PAGES.find(([record]) => matchPath(record, pathname))?.[1]

    if (list) {
      void navigate(list)
    }
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Building2 aria-hidden className="hidden size-4 shrink-0 text-slate-400 sm:block" />
      <div className="w-40 sm:w-64">
        <Combobox
          aria-label={A11Y_LABELS.instituteScope}
          options={options}
          value={instituteId === null ? '' : String(instituteId)}
          onValueChange={choose}
          loading={institutes.isPending}
          placeholder={FILTER_LABELS.allInstitutes}
          emptyMessage={NO_MATCH_MESSAGES.institutes}
        />
      </div>
    </div>
  )
}
