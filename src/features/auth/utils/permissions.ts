import { ADMIN_ROLES, type Role, Roles } from '@/constants/roles'
import type { CurrentUser } from '../types/auth.types'

export function hasAnyRole(user: CurrentUser | null, roles: readonly Role[]): boolean {
  return user !== null && user.roles.some((role) => roles.includes(role as Role))
}

export function isSuperAdmin(user: CurrentUser | null): boolean {
  return hasAnyRole(user, [Roles.SuperAdmin])
}

export function isAdmin(user: CurrentUser | null): boolean {
  return hasAnyRole(user, ADMIN_ROLES)
}
