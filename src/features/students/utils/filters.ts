import type { StudentFilterKey, StudentFilters } from '../types/student.types'

export function toStudentFilters(values: Record<StudentFilterKey, string>): StudentFilters {
  const classId = Number(values.classId)
  const sectionId = Number(values.sectionId)

  return {
    classId: Number.isInteger(classId) && classId > 0 ? classId : undefined,
    sectionId: Number.isInteger(sectionId) && sectionId > 0 ? sectionId : undefined,
    isActive: values.status === 'active' ? true : values.status === 'inactive' ? false : undefined,
  }
}
