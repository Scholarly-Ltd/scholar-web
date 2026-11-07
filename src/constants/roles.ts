export const Roles = {
  SuperAdmin: 'SuperAdmin',
  InstituteAdmin: 'InstituteAdmin',
  Teacher: 'Teacher',
} as const

export type Role = (typeof Roles)[keyof typeof Roles]

export const ADMIN_ROLES: readonly Role[] = [Roles.SuperAdmin, Roles.InstituteAdmin]

export const ROLE_LABELS: Record<Role, string> = {
  SuperAdmin: 'Super Admin',
  InstituteAdmin: 'Institute Admin',
  Teacher: 'Teacher',
}
