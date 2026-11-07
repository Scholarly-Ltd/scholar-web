import type { components } from '@/@types/api'

/*
 * The API reads and writes enums by name ("Mcq", "PastPaper"). Its OpenAPI document types them as
 * numbers because it doesn't describe the JSON string-enum converter, so these use the names.
 */

export type QuestionType = 'Mcq' | 'Short' | 'Long'

export type QuestionCategory = 'Exercise' | 'Additional' | 'PastPaper' | 'Example'


export type Question = Omit<components['schemas']['QuestionDto'], 'id' | 'type' | 'category' | 'text' | 'marks'> & {
  id: number
  type: QuestionType
  category: QuestionCategory
  text: string
  marks: number
}

/**
 * What the question menu searches by. No categories means every category.
 */
export interface QuestionSearch {
  topicIds: readonly number[]
  type: QuestionType
  categories: readonly QuestionCategory[]
}

/**
 * One section of the paper being built: questions of one type, at the same marks each. The
 * shape of the API's PaperSectionInput.
 */
export interface PaperSection {
  type: QuestionType
  marksPerQuestion: number
  questionIds: number[]
}
