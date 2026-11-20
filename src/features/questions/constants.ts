import type { QuestionCategory, QuestionType } from './types/question.types'

export const QUESTION_LABELS = {
  menu: 'Question menu',
} as const

/**
 * The API's QuestionType values; it sends them by name.
 */
export const QUESTION_TYPE_VALUES = {
  mcq: 'Mcq',
  short: 'Short',
  long: 'Long',
} as const satisfies Record<string, QuestionType>

interface Choice<T extends string> {
  value: T
  label: string
}

// In the API's order (QuestionType, QuestionCategory), with the labels the menu shows.
export const QUESTION_TYPES: readonly Choice<QuestionType>[] = [
  { value: QUESTION_TYPE_VALUES.mcq, label: 'MCQs' },
  { value: QUESTION_TYPE_VALUES.short, label: 'Short questions' },
  { value: QUESTION_TYPE_VALUES.long, label: 'Long questions' },
]

export const QUESTION_CATEGORIES: readonly Choice<QuestionCategory>[] = [
  { value: 'Exercise', label: 'Exercise' },
  { value: 'Additional', label: 'Additional' },
  { value: 'PastPaper', label: 'Past papers' },
  { value: 'Example', label: 'Example' },
]

export const QUESTION_TYPE_LABELS = Object.fromEntries(QUESTION_TYPES.map(({ value, label }) => [value, label])) as Record<
  QuestionType,
  string
>

export const QUESTION_CATEGORY_LABELS = Object.fromEntries(QUESTION_CATEGORIES.map(({ value, label }) => [value, label])) as Record<
  QuestionCategory,
  string
>
