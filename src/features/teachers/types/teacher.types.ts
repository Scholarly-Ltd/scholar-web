import type { components } from '@/@types/api'

export type TeacherListItem = components['schemas']['TeacherListItem']

export type TeacherDto = components['schemas']['TeacherDto']

// Adds a teacher without an id, updates the one it names with one (PUT /api/v1/teachers).
export type SaveTeacherRequest = components['schemas']['SaveTeacherRequest']
