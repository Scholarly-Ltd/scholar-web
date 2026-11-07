// Shared by Input, Select and Combobox so every form control looks the same.

export const fieldClasses =
  'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 ' +
  'focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:bg-gray-100'

export function fieldStateClasses(invalid: boolean) {
  return invalid
    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
    : 'border-gray-300 focus:border-brand-500 focus:ring-brand-100'
}

/**
 * The same look for a wrapper whose input sits inside it (e.g. a multi-select with chips).
 */
export function fieldGroupClasses(invalid: boolean, disabled: boolean) {
  return [
    'rounded-lg border bg-white text-sm text-gray-900 focus-within:ring-4',
    disabled ? 'cursor-not-allowed bg-gray-100' : 'cursor-text',
    invalid
      ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-100'
      : 'border-gray-300 focus-within:border-brand-500 focus-within:ring-brand-100',
  ].join(' ')
}
