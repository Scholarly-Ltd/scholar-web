export const lookupKeys = {
  institutes: ['lookups', 'institutes'] as const,
  grades: ['lookups', 'grades'] as const,
  curriculumSubjects: ['lookups', 'subjects'] as const,
  // Every list of a kind, of all institutes: what a change to that kind must invalidate.
  allClasses: ['lookups', 'classes'] as const,
  allSections: ['lookups', 'sections'] as const,
  allSubjects: ['lookups', 'institute-subjects'] as const,
  allSubjectGroups: ['lookups', 'subject-groups'] as const,
  classes: (instituteId?: number) => ['lookups', 'classes', instituteId ?? 'mine'] as const,
  sections: (instituteId?: number) => ['lookups', 'sections', instituteId ?? 'mine'] as const,
  classSections: (classId: number) => ['lookups', 'sections', 'class', classId] as const,
  subjectGroups: (instituteId?: number) => ['lookups', 'subject-groups', instituteId ?? 'mine'] as const,
  subjects: (instituteId?: number) => ['lookups', 'institute-subjects', instituteId ?? 'mine'] as const,
}
