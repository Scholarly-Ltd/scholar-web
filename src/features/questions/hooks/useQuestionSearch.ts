import { useQuery } from '@tanstack/react-query'
import { questionsService } from '../services/questions.service'
import type { QuestionSearch } from '../types/question.types'

const questionKeys = {
  all: ['questions'] as const,
  search: (search: QuestionSearch) => [...questionKeys.all, 'search', search] as const,
}

/**
 * The questions for a search, run only once there is one (the menu searches on request, not
 * as the filters change). The same search again is served from the cache.
 */
export function useQuestionSearch(search: QuestionSearch | null) {
  return useQuery({
    queryKey: questionKeys.search(search!),
    queryFn: () => questionsService.search(search!),
    enabled: search !== null,
    staleTime: 5 * 60_000,
  })
}
