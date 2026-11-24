// Shared by Input, Select and Combobox so every form control looks the same: a recessed glass field
// (.glass-field in index.css), which also draws the focus and invalid states.

const fieldBaseClasses = 'glass-field block w-full px-3 py-2.5 text-sm placeholder:text-slate-500 disabled:cursor-not-allowed'

export const fieldClasses = `${fieldBaseClasses} rounded-full`

export const textareaClasses = `${fieldBaseClasses} rounded-2xl`

export function fieldStateClasses(invalid: boolean) {
  return invalid ? 'glass-invalid' : ''
}

/**
 * The same look for a wrapper whose input sits inside it (e.g. a multi-select with chips).
 */
export function fieldGroupClasses(invalid: boolean, disabled: boolean) {
  return ['glass-field rounded-2xl text-sm', disabled ? 'cursor-not-allowed opacity-60' : 'cursor-text', invalid && 'glass-invalid'].join(
    ' ',
  )
}
