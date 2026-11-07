import { useFormContext } from 'react-hook-form'
import { Input } from '@/components/ui/Input'
import { type AddTestForm, marksKey } from '../utils/addTestSchema'

interface MarksInputProps {
  subjectId: number
  field: 'maxMarks' | 'passingMarks'
  label: string
  // Off until the row is selected (the subject is in the test).
  disabled: boolean
}

/**
 * A marks cell in the Add test subjects table; reads the surrounding form.
 */
export function MarksInput({ subjectId, field, label, disabled }: MarksInputProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<AddTestForm>()
  const key = marksKey(subjectId)
  const error = errors.marks?.[key]?.[field]?.message

  return (
    // Fixed width: the field itself is w-full, and marks are at most five digits.
    <div className="w-28 py-2">
      <Input
        type="number"
        inputMode="numeric"
        min="0"
        max="10000"
        aria-label={label}
        disabled={disabled}
        invalid={!!error}
        {...register(`marks.${key}.${field}`)}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
