import { useQuery } from '@tanstack/react-query'
import { type IdCardRequest, idCardsService } from '../services/idCards.service'
import { idCardKeys } from './idCardKeys'

// Options lists change only when students are admitted or moved.
const OPTIONS_STALE_TIME = 5 * 60_000

/**
 * The chosen class's sections; waits until a class is chosen.
 */
export function useIdCardSections(classId: number | undefined, instituteId?: number) {
  return useQuery({
    queryKey: idCardKeys.sections(classId, instituteId),
    queryFn: () => idCardsService.sections(classId!, instituteId),
    enabled: classId !== undefined,
    staleTime: OPTIONS_STALE_TIME,
  })
}

/**
 * The chosen class's students, or one section's; waits until a class is chosen.
 */
export function useIdCardStudents(classId: number | undefined, sectionId?: number, instituteId?: number) {
  return useQuery({
    queryKey: idCardKeys.students(classId, sectionId, instituteId),
    queryFn: () => idCardsService.students(classId!, sectionId, instituteId),
    enabled: classId !== undefined,
    staleTime: OPTIONS_STALE_TIME,
  })
}

/**
 * The cards for a generated request; nothing until Generate is pressed.
 */
export function useIdCards(request: IdCardRequest | null) {
  return useQuery({
    queryKey: idCardKeys.cards(request),
    queryFn: () => idCardsService.cards(request!),
    enabled: request !== null,
  })
}
