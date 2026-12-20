import { createBrowserRouter, type RouteObject } from 'react-router'
import { PageSpinner } from '@/components/ui/Spinner'
import { PAGE_TITLES } from '@/constants/labels'
import { navigation } from '@/constants/navigation'
import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PageErrorBoundary, RootErrorBoundary } from './error-boundaries'
import { GuestOnly, RequireAuth } from './guards'
import { ROUTES } from './paths'

/**
 * Pages already ported, by route, each loaded on first visit as its own chunk.
 * Every other sidebar link shows "Coming soon".
 */
const pages: Partial<Record<string, RouteObject['lazy']>> = {
  [ROUTES.sections]: async () => ({ Component: (await import('@/pages/SectionsPage')).SectionsPage }),
  [ROUTES.classes]: async () => ({ Component: (await import('@/pages/ClassesPage')).ClassesPage }),
  [ROUTES.subjects]: async () => ({ Component: (await import('@/pages/SubjectsPage')).SubjectsPage }),
  [ROUTES.subjectGroups]: async () => ({ Component: (await import('@/pages/SubjectGroupsPage')).SubjectGroupsPage }),
  [ROUTES.students]: async () => ({ Component: (await import('@/pages/StudentsPage')).StudentsPage }),
  [ROUTES.registerStudent]: async () => ({ Component: (await import('@/pages/StudentRegistrationPage')).StudentRegistrationPage }),
  [ROUTES.fees]: async () => ({ Component: (await import('@/pages/FeesPage')).FeesPage }),
  [ROUTES.expenses]: async () => ({ Component: (await import('@/pages/ExpensesPage')).ExpensesPage }),
  [ROUTES.examGroups]: async () => ({ Component: (await import('@/pages/ExamGroupsPage')).ExamGroupsPage }),
  [ROUTES.examGroupExams]: async () => ({ Component: (await import('@/pages/AddExamPage')).AddExamPage }),
  [ROUTES.generatePaper]: async () => ({ Component: (await import('@/pages/GeneratePaperPage')).GeneratePaperPage }),
  [ROUTES.generatePaperGrades]: async () => ({ Component: (await import('@/pages/GradesPage')).GradesPage }),
  [ROUTES.generatePaperSubjects]: async () => ({ Component: (await import('@/pages/GradeSubjectsPage')).GradeSubjectsPage }),
  [ROUTES.generatePaperChapters]: async () => ({ Component: (await import('@/pages/ChaptersPage')).ChaptersPage }),
  [ROUTES.generatePaperQuestions]: async () => ({ Component: (await import('@/pages/PaperQuestionsPage')).PaperQuestionsPage }),
  [ROUTES.papers]: async () => ({ Component: (await import('@/pages/PapersPage')).PapersPage }),
  [ROUTES.pastPapers]: async () => ({ Component: (await import('@/pages/PastPapersPage')).PastPapersPage }),
  [ROUTES.pastPaperGrades]: async () => ({ Component: (await import('@/pages/PastPaperGradesPage')).PastPaperGradesPage }),
  [ROUTES.pastPaperSubjects]: async () => ({ Component: (await import('@/pages/PastPaperSubjectsPage')).PastPaperSubjectsPage }),
  [ROUTES.pastPaperList]: async () => ({ Component: (await import('@/pages/PastPaperListPage')).PastPaperListPage }),
  [ROUTES.paperSettings]: async () => ({ Component: (await import('@/pages/PaperSettingsPage')).PaperSettingsPage }),
  [ROUTES.testGroups]: async () => ({ Component: (await import('@/pages/TestGroupsPage')).TestGroupsPage }),
  [ROUTES.testGroupAddTest]: async () => ({ Component: (await import('@/pages/AddTestPage')).AddTestPage }),
  [ROUTES.idCards]: async () => ({ Component: (await import('@/pages/IdCardsPage')).IdCardsPage }),
  [ROUTES.teachers]: async () => ({ Component: (await import('@/pages/TeachersPage')).TeachersPage }),
  [ROUTES.institutes]: async () => ({ Component: (await import('@/pages/InstitutesPage')).InstitutesPage }),
}

// Routes are nested under "/", so they're registered without its leading slash.
const relative = (path: string) => path.slice(1)

const placeholderRoutes: RouteObject[] = navigation
  .flatMap((group) => group.items)
  .filter((item) => item.to !== ROUTES.home && !(item.to in pages))
  .map((item) => ({ path: relative(item.to), element: <ComingSoonPage title={item.label} /> }))

export const router = createBrowserRouter([
  {
    // Anything that fails outside a page (the guards, the layouts, the login page) ends up here.
    ErrorBoundary: RootErrorBoundary,
    children: [
      {
        element: <GuestOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              {
                path: ROUTES.login,
                lazy: async () => ({ Component: (await import('@/pages/LoginPage')).LoginPage }),
              },
            ],
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: ROUTES.home,
            element: <MainLayout />,
            HydrateFallback: () => <PageSpinner fullScreen />,
            children: [
              {
                // A page that fails to load or throws shows the error here, inside the layout.
                ErrorBoundary: PageErrorBoundary,
                children: [
                  {
                    index: true,
                    lazy: async () => ({ Component: (await import('@/pages/DashboardPage')).DashboardPage }),
                  },
                  ...Object.entries(pages).map(([path, lazy]) => ({ path: relative(path), lazy })),
                  {
                    // Not ported yet: the saved papers' Quick Open and Preview land here.
                    path: relative(ROUTES.paperPreview),
                    element: <ComingSoonPage title={PAGE_TITLES.paperPreview} />,
                  },
                  ...placeholderRoutes,
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
