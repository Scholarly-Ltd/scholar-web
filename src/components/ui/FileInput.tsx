import { clsx } from 'clsx'
import type { InputHTMLAttributes, Ref } from 'react'

interface FileInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> {
  invalid?: boolean
  onFileChange: (file: File | null) => void
  ref?: Ref<HTMLInputElement>
}

/**
 * A native file picker styled like the other fields; reports the chosen file (or null).
 */
export function FileInput({ invalid = false, className, onFileChange, ...props }: FileInputProps) {
  return (
    <input
      type="file"
      aria-invalid={invalid || undefined}
      onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
      className={clsx(
        'block w-full rounded-lg border bg-white text-sm text-gray-600 focus:ring-4 focus:outline-none',
        'file:mr-3 file:border-0 file:border-r file:border-gray-200 file:bg-gray-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-100',
        invalid ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-gray-300 focus:border-brand-500 focus:ring-brand-100',
        className,
      )}
      {...props}
    />
  )
}
