// Shared by Input, Select and Combobox so every form control looks the same.

const fieldBaseClasses =
  'glass-accent glass-field block w-full border px-3 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed'

export const fieldClasses = `${fieldBaseClasses} glass-input-pill`

export const textareaClasses = `${fieldBaseClasses} rounded-2xl`

export function fieldStateClasses(invalid: boolean) {
  return invalid ? 'glass-invalid' : ''
}

/**
 * The same look for a wrapper whose input sits inside it (e.g. a multi-select with chips).
 */
export function fieldGroupClasses(invalid: boolean, disabled: boolean) {
  return [
    'glass-accent glass-field-group rounded-2xl border text-sm',
    disabled ? 'cursor-not-allowed opacity-60' : 'cursor-text',
    invalid && 'glass-invalid',
  ].join(' ')
}
