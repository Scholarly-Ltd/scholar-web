import { clsx } from 'clsx'
import type { InputHTMLAttributes, Ref } from 'react'
import { fieldStateClasses } from './field-styles'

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
        'glass-accent glass-field glass-input-pill block w-full border py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:border-r file:border-white/10 file:bg-white/[0.06] file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-200 hover:file:bg-white/[0.12]',
        fieldStateClasses(invalid),
        className,
      )}
      {...props}
    />
  )
}
