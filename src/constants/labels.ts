import type { DayPart } from '@/utils/dates'

/**
 * Short UI text used in more than one place: buttons, field and column names, page titles,
 * placeholders. A page's one-off copy (its description, a field's hint) stays with the page.
 */

/**
 * The records the app manages, as they appear in sentences: "Add class", "Delete exam group?".
 */
export const ENTITIES = {
  class: 'class',
  exam: 'exam',
  examGroup: 'exam group',
  expense: 'expense',
  institute: 'institute',
  paper: 'paper',
  pastPaper: 'past paper',
  section: 'section',
  student: 'student',
  subject: 'subject',
  subjectGroup: 'subject group',
  teacher: 'teacher',
  test: 'test',
  testGroup: 'test group',
} as const

export type Entity = (typeof ENTITIES)[keyof typeof ENTITIES]

export const ACTION_LABELS = {
  activate: 'Activate',
  back: 'Back',
  cancel: 'Cancel',
  close: 'Close',
  deactivate: 'Deactivate',
  delete: 'Delete',
  dismiss: 'Dismiss',
  edit: 'Edit',
  goToDashboard: 'Go to the dashboard',
  reloadPage: 'Reload page',
  saveChanges: 'Save changes',
  search: 'Search',
  select: 'Select',
  signOut: 'Sign out',
  tryAgain: 'Try again',
  add: (entity: Entity) => `Add ${entity}`,
  editEntity: (entity: Entity) => `Edit ${entity}`,
} as const

/**
 * An add/edit form dialog's title and submit button.
 */
export function formDialogLabels(entity: Entity, isEditing: boolean) {
  return {
    title: isEditing ? ACTION_LABELS.editEntity(entity) : ACTION_LABELS.add(entity),
    submit: isEditing ? ACTION_LABELS.saveChanges : ACTION_LABELS.add(entity),
  }
}

/**
 * Field and column names that several features share.
 */
export const FIELD_LABELS = {
  address: 'Address',
  amount: 'Amount (Rs.)',
  class: 'Class',
  classes: 'Classes',
  code: 'Code',
  date: 'Date',
  description: 'Description',
  email: 'Email',
  exams: 'Exams',
  fees: 'Fees',
  fullName: 'Full name',
  institute: 'Institute',
  institutes: 'Institutes',
  name: 'Name',
  password: 'Password',
  questions: 'Questions',
  section: 'Section',
  sections: 'Sections',
  status: 'Status',
  student: 'Student',
  students: 'Students',
  subject: 'Subject',
  subjects: 'Subjects',
  teachers: 'Teachers',
  tests: 'Tests',
  type: 'Type',
} as const

/**
 * Each page's title; the sidebar links to it by the same name.
 */
export const PAGE_TITLES = {
  attendance: 'Attendance',
  classes: 'Classes',
  dashboard: 'Dashboard',
  examGroups: 'Exam Groups',
  expenses: 'Expenses',
  fees: 'Fees',
  generatePaper: 'Generate Paper',
  idCards: 'ID Cards',
  institutes: 'Institutes',
  paperPreview: 'Paper preview',
  paperSettings: 'Paper Settings',
  pastPapers: 'Past Papers',
  registerStudent: 'Register student',
  savedPapers: 'Saved Papers',
  sections: 'Sections',
  students: 'Students',
  subjectGroups: 'Subject Groups',
  subjects: 'Subjects',
  teachers: 'Teachers',
  testGroups: 'Test Groups',
} as const

export const STATUS_LABELS = {
  active: 'Active',
  inactive: 'Inactive',
} as const

export const FILTER_LABELS = {
  allInstitutes: 'All institutes',
  allSections: 'All sections',
  allStatuses: 'All statuses',
  byStatus: 'Filter by status',
} as const

export const SEARCH_PLACEHOLDERS = {
  class: 'Search class',
  institute: 'Search institute',
  section: 'Search section',
  sections: 'Search sections',
  student: 'Search student',
  subjectGroup: 'Search subject group',
} as const

// What a searchable dropdown says when nothing matches the search.
export const NO_MATCH_MESSAGES = {
  any: 'No matches',
  classes: 'No classes match',
  institutes: 'No institutes match',
  sections: 'No sections match',
  subjects: 'No subjects match',
} as const

// A dependent dropdown's hint while what it depends on is missing.
export const FIELD_HINTS = {
  classHasNoSections: 'This class has no sections.',
  selectClassFirst: 'Select a class first',
  selectInstituteFirst: 'Select an institute first',
  selectInstituteInTopBar: 'Select an institute in the top bar',
} as const

export const EMPTY_STATE_TEXT = {
  tryDifferentName: 'Try a different name.',
  noRecords: 'No records found.',
} as const

/**
 * Names for controls that show only an icon, and other text screen readers announce.
 */
export const A11Y_LABELS = {
  clearSelection: 'Clear selection',
  firstPage: 'First page',
  instituteScope: 'Institute to work in',
  lastPage: 'Last page',
  mainNavigation: 'Main',
  nextPage: 'Next page',
  openUserMenu: 'Open user menu',
  pagination: 'Pagination',
  previousPage: 'Previous page',
  roles: 'Roles',
  rowActions: 'Row actions',
  rowActionsColumn: 'Actions',
  selectAllRows: 'Select all rows on this page',
  selectRow: 'Select row',
  selected: 'Selected',
  showOptions: 'Show options',
  signedInUser: 'Signed in user',
  toggleSidebar: 'Toggle sidebar',
} as const

export const PAGINATION_TEXT = {
  noResults: 'No results',
  of: 'of',
  page: 'Page',
  rowsPerPage: 'Rows per page',
  showing: 'Showing',
} as const

/**
 * How the sidebar's ID card greets the user through the day.
 */
export const GREETINGS = {
  morning: 'Good morning',
  afternoon: 'Good afternoon',
  evening: 'Good evening',
  night: 'Working late',
} as const satisfies Record<DayPart, string>

export const APP_NAME = 'Scholar'

/**
 * The browser tab's title for a page: "Classes · Scholar".
 */
export const documentTitle = (page: string) => `${page} · ${APP_NAME}`
