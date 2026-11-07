import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { testGroupsService } from '../services/testGroups.service'
import type { SaveTestGroupTestRequest } from '../types/testGroup.types'
import { testGroupKeys } from './testGroupKeys'

export function useTestGroupTest(testGroupId: number, subjectGroupId: number | undefined) {
  return useQuery({
    queryKey: [...testGroupKeys.all, 'test', testGroupId, subjectGroupId],
    queryFn: () => testGroupsService.test(testGroupId, subjectGroupId!),
    enabled: subjectGroupId !== undefined,
  })
}

interface SaveTestVariables {
  testGroupId: number
  subjectGroupId: number
  body: SaveTestGroupTestRequest
}

export function useSaveTestGroupTest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ testGroupId, subjectGroupId, body }: SaveTestVariables) => testGroupsService.saveTest(testGroupId, subjectGroupId, body),
    // The list's test count, and the saved test itself.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: testGroupKeys.all }),
  })
}
