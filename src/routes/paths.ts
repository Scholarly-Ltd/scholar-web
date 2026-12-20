import { generatePath } from 'react-router'
import { toSlug } from '@/utils/format'

/**
 * Every URL in the app. The router registers these patterns and links use them, so a route is
 * renamed here only. Patterns with parameters are linked to through `paths` below.
 */
export const ROUTES = {
  home: '/',
  login: '/login',

  sections: '/sections',
  classes: '/classes',
  subjects: '/subjects',
  subjectGroups: '/subject-groups',

  students: '/students',
  registerStudent: '/students/register',
  attendance: '/attendance',

  fees: '/fees',
  expenses: '/expenses',

  examGroups: '/exam-groups',
  examGroupExams: '/exam-groups/:examGroupId/add-exam',

  generatePaper: '/generate-paper',
  generatePaperGrades: '/generate-paper/:board',
  generatePaperSubjects: '/generate-paper/:board/:grade',
  generatePaperChapters: '/generate-paper/:board/:grade/:subject',
  generatePaperQuestions: '/generate-paper/:board/:grade/:subject/questions',

  papers: '/papers',
  paperPreview: '/papers/:paperId',
  pastPapers: '/past-papers',
  pastPaperGrades: '/past-papers/:board',
  pastPaperSubjects: '/past-papers/:board/:grade',
  pastPaperList: '/past-papers/:board/:grade/:subject',
  paperSettings: '/paper-settings',

  testGroups: '/test-groups',
  testGroupAddTest: '/test-groups/:testGroupId/add-test',

  idCards: '/reports/id-cards',
  teachers: '/teachers',
  institutes: '/institutes',
} as const

/**
 * Links to the routes that take parameters. generatePath checks each pattern's parameter names,
 * so a renamed parameter fails to compile instead of producing a broken link.
 */
export const paths = {
  examGroupExams: (examGroupId: number) => generatePath(ROUTES.examGroupExams, { examGroupId: String(examGroupId) }),

  testGroupAddTest: (testGroupId: number) => generatePath(ROUTES.testGroupAddTest, { testGroupId: String(testGroupId) }),

  paperPreview: (paperId: number) => generatePath(ROUTES.paperPreview, { paperId: String(paperId) }),

  // The Generate Paper steps take names or slugs (slugging a slug changes nothing): "1st Year" -> /1st-year.
  generatePaperGrades: (board: string) => generatePath(ROUTES.generatePaperGrades, { board: toSlug(board) }),

  generatePaperSubjects: (board: string, grade: string) =>
    generatePath(ROUTES.generatePaperSubjects, { board: toSlug(board), grade: toSlug(grade) }),

  generatePaperChapters: (board: string, grade: string, subject: string) =>
    generatePath(ROUTES.generatePaperChapters, { board: toSlug(board), grade: toSlug(grade), subject: toSlug(subject) }),

  // The Past Papers steps take names or slugs, like Generate Paper's: "Lahore Board" -> /lahore-board.
  pastPaperGrades: (board: string) => generatePath(ROUTES.pastPaperGrades, { board: toSlug(board) }),

  pastPaperSubjects: (board: string, grade: string) =>
    generatePath(ROUTES.pastPaperSubjects, { board: toSlug(board), grade: toSlug(grade) }),

  pastPaperList: (board: string, grade: string, subject: string) =>
    generatePath(ROUTES.pastPaperList, { board: toSlug(board), grade: toSlug(grade), subject: toSlug(subject) }),

  generatePaperQuestions: (board: string, grade: string, subject: string) =>
    generatePath(ROUTES.generatePaperQuestions, { board: toSlug(board), grade: toSlug(grade), subject: toSlug(subject) }),
}

/**
 * What the chapters step hands the questions step, in the history entry rather than the URL so
 * the URL stays readable. Absent when the questions page is opened directly or reloaded.
 */
export interface GeneratePaperQuestionsState {
  topicIds: number[]
}
