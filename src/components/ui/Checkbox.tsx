import { clsx } from 'clsx'
import type { InputHTMLAttributes, Ref } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  indeterminate?: boolean
  ref?: Ref<HTMLInputElement>
}

export function Checkbox({ indeterminate = false, className, ref, ...props }: CheckboxProps) {
  return (
    <input
      type="checkbox"
      // `indeterminate` exists only as a DOM property, not an attribute.
      ref={(element) => {
        if (element) {
          element.indeterminate = indeterminate
        }

        if (typeof ref === 'function') {
          ref(element)
        } else if (ref) {
          ref.current = element
        }
      }}
      className={clsx(
        'size-4 cursor-pointer rounded border-gray-300 accent-brand-600 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

interface SelectAllCheckboxProps extends Omit<CheckboxProps, 'checked' | 'indeterminate' | 'onChange'> {
  // How many of the group are selected, out of `total`.
  selected: number
  total: number
  // True to select the whole group, false to clear it.
  onChange: (selectAll: boolean) => void
}

/**
 * Selects or clears a whole group: ticked when all are selected, a dash when only some are.
 */
export function SelectAllCheckbox({ selected, total, onChange, ...props }: SelectAllCheckboxProps) {
  return (
    <Checkbox
      checked={total > 0 && selected === total}
      indeterminate={selected > 0 && selected < total}
      onChange={(event) => onChange(event.target.checked)}
      {...props}
    />
  )
}
