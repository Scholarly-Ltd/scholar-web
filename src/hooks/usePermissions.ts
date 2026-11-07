import { isAdmin, isSuperAdmin } from '@/features/auth'
import { useAuth } from './useAuth'

/**
 * What the signed-in user may do, for showing or hiding UI. The API enforces the same rules.
 */
export function usePermissions() {
  const { user } = useAuth()

  return {
    // Institute and super admins manage records; teachers only view them.
    isAdmin: isAdmin(user),
    // Sees every institute, and picks one when adding a record.
    isSuperAdmin: isSuperAdmin(user),
  }
}
