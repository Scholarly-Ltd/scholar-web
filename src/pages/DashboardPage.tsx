import { clsx } from 'clsx'
import { Building2, CircleCheck, FileQuestion, FileStack, FileText, GraduationCap, Users } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { PageSpinner } from '@/components/ui/Spinner'
import { FIELD_LABELS, PAGE_TITLES } from '@/constants/labels'
import { type Stat, StatCard, useDashboard } from '@/features/dashboard'
import { useAuth } from '@/hooks/useAuth'
import { PageHeader } from '@/layouts/components/PageHeader'

// The chart library is most of this page's code, so it loads separately: the stat cards don't wait
// for it. The download starts with the page, alongside the dashboard request, not after it.
const chartModule = import('@/features/dashboard/components/QuestionTypesChart')
const QuestionTypesChart = lazy(() => chartModule.then((module) => ({ default: module.QuestionTypesChart })))

export function DashboardPage() {
  const { user } = useAuth()
  const { data, isPending, error } = useDashboard()

  const greeting = user?.fullName ? `Welcome back, ${user.fullName}` : 'Welcome back'

  if (isPending) {
    return <PageSpinner />
  }

  if (error) {
    // Reported by the query client's toast, with Try again; the page keeps its heading.
    return <PageHeader title={greeting} documentTitle={PAGE_TITLES.dashboard} />
  }

  const totalInstitutes = data.totalInstitutes ?? 0
  const activeInstitutes = data.activeInstitutes ?? 0

  const stats: Stat[] = data.isSuperAdmin
    ? [
        { label: FIELD_LABELS.institutes, value: totalInstitutes, icon: Building2 },
        { label: 'Active institutes', value: activeInstitutes, hint: `of ${totalInstitutes} institutes`, icon: CircleCheck },
        { label: FIELD_LABELS.students, value: data.totalStudents ?? 0, icon: GraduationCap },
        { label: FIELD_LABELS.questions, value: data.totalQuestions ?? 0, icon: FileQuestion },
        { label: 'Papers', value: data.totalTests ?? 0, hint: `${data.testsThisMonth ?? 0} this month`, icon: FileText },
        { label: 'Past papers', value: data.totalPastPapers ?? 0, icon: FileStack },
      ]
    : [
        {
          label: FIELD_LABELS.students,
          value: data.totalStudents ?? 0,
          hint: `${data.studentsThisMonth ?? 0} joined this month`,
          icon: GraduationCap,
        },
        { label: FIELD_LABELS.teachers, value: data.totalTeachers ?? 0, icon: Users },
        { label: 'Papers', value: data.totalTests ?? 0, hint: `${data.testsThisMonth ?? 0} this month`, icon: FileText },
        { label: FIELD_LABELS.questions, value: data.totalQuestions ?? 0, icon: FileQuestion },
      ]

  return (
    <>
      <PageHeader title={greeting} documentTitle={PAGE_TITLES.dashboard} description="Here's what's happening at a glance." />

      {/* One row on laptops and up: six cards for super admins, four for everyone else. */}
      <div className={clsx('grid gap-4 sm:grid-cols-2', stats.length > 4 ? 'lg:grid-cols-3 xl:grid-cols-6' : 'xl:grid-cols-4')}>
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Thirds on full-size screens: a chart is as wide as two of the six stat cards above. */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Suspense fallback={<ChartPlaceholder title={FIELD_LABELS.questions} />}>
          <QuestionTypesChart
            mcqs={data.totalMcqs ?? 0}
            shortQuestions={data.totalShortQuestions ?? 0}
            longQuestions={data.totalLongQuestions ?? 0}
          />
        </Suspense>
      </div>
    </>
  )
}

// The chart card's frame while its code loads, about as tall as the chart, so nothing shifts.
function ChartPlaceholder({ title }: { title: string }) {
  return (
    <section role="status" className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      <div className="mt-4 h-48 animate-pulse rounded-lg bg-gray-50" />
      <span className="sr-only">Loading chart…</span>
    </section>
  )
}
