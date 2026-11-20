import { clsx } from 'clsx'
import type { InputHTMLAttributes, Ref, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { fieldClasses, fieldStateClasses as stateClasses, textareaClasses } from './field-styles'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
  ref?: Ref<HTMLInputElement>
}

export function Input({ invalid = false, className, ...props }: InputProps) {
  return <input aria-invalid={invalid || undefined} className={clsx(fieldClasses, stateClasses(invalid), className)} {...props} />
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
  ref?: Ref<HTMLSelectElement>
}

export function Select({ invalid = false, className, children, ...props }: SelectProps) {
  return (
    <select aria-invalid={invalid || undefined} className={clsx(fieldClasses, stateClasses(invalid), className)} {...props}>
      {children}
    </select>
  )
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ invalid = false, className, rows = 3, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      rows={rows}
      className={clsx(textareaClasses, stateClasses(invalid), 'resize-y', className)}
      {...props}
    />
  )
}
