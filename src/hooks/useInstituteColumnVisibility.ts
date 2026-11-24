import type { ColumnVisibilityState } from '@tanstack/react-table'
import { usePermissions } from './usePermissions'

// Module constants, so the table gets the same object on every render.
const SHOW_INSTITUTE: ColumnVisibilityState = {}
const HIDE_INSTITUTE: ColumnVisibilityState = { instituteName: false }

/**
 * Column visibility for a list with an `instituteName` column: only a super admin seeing every
 * institute's records needs to know whose each row is.
 */
export function useInstituteColumnVisibility(): ColumnVisibilityState {
  return usePermissions().seesAllInstitutes ? SHOW_INSTITUTE : HIDE_INSTITUTE
}
