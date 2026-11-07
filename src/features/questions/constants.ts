import type { QuestionCategory, QuestionType } from './types/question.types'

interface Choice<T extends string> {
  value: T
  label: string
}

// In the API's order (QuestionType, QuestionCategory), with the labels the menu shows.
export const QUESTION_TYPES: readonly Choice<QuestionType>[] = [
  { value: 'Mcq', label: 'MCQs' },
  { value: 'Short', label: 'Short questions' },
  { value: 'Long', label: 'Long questions' },
]

export const QUESTION_CATEGORIES: readonly Choice<QuestionCategory>[] = [
  { value: 'Exercise', label: 'Exercise' },
  { value: 'Additional', label: 'Additional' },
  { value: 'PastPaper', label: 'Past papers' },
  { value: 'Example', label: 'Example' },
]

export const QUESTION_TYPE_LABELS = Object.fromEntries(QUESTION_TYPES.map(({ value, label }) => [value, label])) as Record<QuestionType, string>

export const QUESTION_CATEGORY_LABELS = Object.fromEntries(QUESTION_CATEGORIES.map(({ value, label }) => [value, label])) as Record<QuestionCategory, string>
