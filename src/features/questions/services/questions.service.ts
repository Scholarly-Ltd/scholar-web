import type { components } from '@/@types/api'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import type { Question, QuestionSearch } from '../types/question.types'

type ApiType = components['schemas']['QuestionType']
type ApiCategory = components['schemas']['QuestionCategory']

export const questionsService = {
  // The chosen topics' questions of one type, from the chosen categories (all when none).
  search: async ({ topicIds, type, categories }: QuestionSearch): Promise<Question[]> => {
    const questions = await unwrap(
      api.GET('/api/v1/papers/questions', {
        params: {
          query: {
            TopicIds: [...topicIds],
            // Enum names, not the numbers the generated types expect (see question.types.ts).
            Type: type as unknown as ApiType,
            Categories: categories as unknown as ApiCategory[],
          },
        },
      }),
    )

    return questions as unknown as Question[]
  },
}
