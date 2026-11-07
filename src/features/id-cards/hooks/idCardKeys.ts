import type { IdCardRequest } from '../services/idCards.service'

export const idCardKeys = {
  all: ['id-cards'] as const,
  sections: (classId?: number, instituteId?: number) => ['id-cards', 'sections', classId, instituteId] as const,
  students: (classId?: number, section?: string, instituteId?: number) => ['id-cards', 'students', classId, section, instituteId] as const,
  cards: (request: IdCardRequest | null) => ['id-cards', 'cards', request] as const,
}
