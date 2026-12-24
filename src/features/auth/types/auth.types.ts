import type { components } from '@/@types/api'

type ApiCurrentUser = components['schemas']['CurrentUserResponse']

/**
 * The signed-in user as the app uses it. The API always sends id, email and roles, but its
 * OpenAPI document marks them nullable, so toCurrentUser converts the response once, when it is loaded.
 */
export interface CurrentUser {
  id: string
  email: string
  fullName: string | null
  roles: string[]
  institute?: ApiCurrentUser['institute']
}

export const toCurrentUser = (user: ApiCurrentUser): CurrentUser => ({
  id: user.id ?? '',
  email: user.email ?? '',
  fullName: user.fullName ?? null,
  roles: user.roles ?? [],
  institute: user.institute,
})
