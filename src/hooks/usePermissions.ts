import { isAdmin, isSuperAdmin } from '@/features/auth'
import { useAuth } from './useAuth'
import { useInstituteScope } from './useInstituteScope'

/**
 * What the signed-in user may do, for showing or hiding UI. The API enforces the same rules.
 */
export function usePermissions() {
  const { user } = useAuth()
  const { instituteId } = useInstituteScope()
  const superAdmin = isSuperAdmin(user)
  // A super admin who picked an institute in the top bar works like that institute's admin.
  const seesAllInstitutes = superAdmin && instituteId === null

  return {
    // Institute and super admins manage records; teachers only view them.
    isAdmin: isAdmin(user),
    // May switch institutes in the top bar.
    isSuperAdmin: superAdmin,
    // Sees every institute's records, and picks one when adding a record.
    seesAllInstitutes,
  }
}
