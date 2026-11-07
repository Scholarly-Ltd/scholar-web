import type { StudentFilterKey, StudentFilters } from '../types/student.types'

export function toStudentFilters(values: Record<StudentFilterKey, string>): StudentFilters {
  const classId = Number(values.classId)

  return {
    classId: Number.isInteger(classId) && classId > 0 ? classId : undefined,
    section: values.section || undefined,
    isActive: values.status === 'active' ? true : values.status === 'inactive' ? false : undefined,
  }
}
