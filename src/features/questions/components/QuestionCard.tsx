import { Check, Star } from 'lucide-react'
import { Checkbox } from '@/components/ui/Checkbox'
import { QUESTION_CATEGORY_LABELS, QUESTION_TYPE_LABELS } from '../constants'
import type { Question } from '../types/question.types'

const OPTION_LETTERS = 'ABCDEF'

interface QuestionCardProps {
  question: Question
  selected: boolean
  onSelectedChange: (selected: boolean) => void
}

/**
 * A question to pick for the paper: its text, an MCQ's options with the answer marked, and chips
 * for its type, marks and source. The whole card is the checkbox's label, highlighted when picked.
 */
export function QuestionCard({ question, selected, onSelectedChange }: QuestionCardProps) {
  const isMcq = question.type === 'Mcq'
  const options = question.options ?? []

  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-white p-3.5 transition-colors hover:bg-gray-50/80 has-checked:border-brand-500 has-checked:bg-brand-50/60 has-checked:ring-1 has-checked:ring-brand-500">
      <Checkbox className="mt-0.5" checked={selected} onChange={(event) => onSelectedChange(event.target.checked)} />

      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-snug font-medium text-gray-900">{question.text}</span>

        {isMcq && options.length > 0 && (
          <span className="mt-2.5 grid gap-1.5 @2xl:grid-cols-2">
            {options.map((option, index) => (
              <span
                key={option.id}
                className={
                  option.isCorrect
                    ? 'flex items-start gap-2 rounded-lg bg-emerald-50 px-2 py-1 text-xs text-emerald-800'
                    : 'flex items-start gap-2 rounded-lg px-2 py-1 text-xs text-gray-600'
                }
              >
                <span
                  aria-hidden
                  className={
                    option.isCorrect
                      ? 'mt-px inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-emerald-600 bg-emerald-600 text-[10px] font-semibold text-white'
                      : 'mt-px inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-gray-300 text-[10px] font-semibold text-gray-500'
                  }
                >
                  {OPTION_LETTERS[index] ?? '•'}
                </span>
                <span className="min-w-0">{option.text}</span>
                {option.isCorrect && (
                  <>
                    <Check aria-hidden className="mt-0.5 ml-auto size-3.5 shrink-0 text-emerald-600" strokeWidth={2.5} />
                    <span className="sr-only">(correct answer)</span>
                  </>
                )}
              </span>
            ))}
          </span>
        )}

        <span className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
          {!isMcq && (
            <>
              <span className="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-700">
                {QUESTION_TYPE_LABELS[question.type]}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                <Star aria-hidden className="size-3 fill-current" />
                {question.marks} {question.marks === 1 ? 'mark' : 'marks'}
              </span>
            </>
          )}
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 font-medium text-gray-600">
            {QUESTION_CATEGORY_LABELS[question.category] ?? question.category}
          </span>
        </span>
      </span>
    </label>
  )
}
