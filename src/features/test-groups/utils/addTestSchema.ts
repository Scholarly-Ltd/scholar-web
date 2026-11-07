import { z } from 'zod'

// The API takes whole marks from 0 to 10,000; empty means "not set".
const marks = z.string().refine((value) => value === '' || (/^\d+$/.test(value) && Number(value) <= 10_000), 'Enter 0 to 10,000.')

/**
 * Marks are keyed `s<subjectId>`: a bare number would make react-hook-form treat the path
 * segment as an array index.
 */
export const marksKey = (subjectId: number) => `s${subjectId}`

export const addTestSchema = z
  .object({
    sectionIds: z.array(z.string()).min(1, 'Select at least one section.'),
    // The subjects table's selection: the subjects the test covers.
    subjectIds: z.array(z.string()).min(1, 'Select at least one subject.'),
    marks: z.record(z.string(), z.object({ maxMarks: marks, passingMarks: marks })),
  })
  .superRefine((values, ctx) => {
    for (const subjectId of values.subjectIds) {
      const key = marksKey(Number(subjectId))
      const { maxMarks = '', passingMarks = '' } = values.marks[key] ?? {}

      if (maxMarks !== '' && passingMarks !== '' && Number(passingMarks) > Number(maxMarks)) {
        ctx.addIssue({ code: 'custom', path: ['marks', key, 'passingMarks'], message: "Can't be more than max marks." })
      }
    }
  })

export type AddTestForm = z.infer<typeof addTestSchema>
