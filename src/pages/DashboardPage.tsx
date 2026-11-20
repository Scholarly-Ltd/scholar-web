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
  const totalStudents = data.totalStudents ?? 0
  const totalPapers = data.totalTests ?? 0
  const studentsThisMonth = data.studentsThisMonth ?? 0
  const papersThisMonth = data.testsThisMonth ?? 0

  const stats: Stat[] = data.isSuperAdmin
    ? [
        { label: FIELD_LABELS.institutes, value: totalInstitutes, icon: Building2, accent: 'violet' },
        {
          label: 'Active institutes',
          value: activeInstitutes,
          hint: `of ${totalInstitutes} institutes`,
          icon: CircleCheck,
          accent: 'emerald',
        },
        { label: FIELD_LABELS.students, value: totalStudents, icon: GraduationCap, accent: 'violet' },
        { label: FIELD_LABELS.questions, value: data.totalQuestions ?? 0, icon: FileQuestion, accent: 'orange' },
        { label: 'Papers', value: totalPapers, hint: `${papersThisMonth} this month`, icon: FileText, accent: 'orange' },
        { label: 'Past papers', value: data.totalPastPapers ?? 0, icon: FileStack, accent: 'violet' },
      ]
    : [
        {
          label: FIELD_LABELS.students,
          value: totalStudents,
          hint: `${studentsThisMonth} joined this month`,
          icon: GraduationCap,
          accent: 'violet',
        },
        { label: FIELD_LABELS.teachers, value: data.totalTeachers ?? 0, icon: Users, accent: 'orange' },
        { label: 'Papers', value: totalPapers, hint: `${papersThisMonth} this month`, icon: FileText, accent: 'orange' },
        { label: FIELD_LABELS.questions, value: data.totalQuestions ?? 0, icon: FileQuestion, accent: 'emerald' },
      ]

  return (
    <div className="dashboard-scene relative mx-auto w-full max-w-[1600px]">
      <PageHeader
        title={greeting}
        documentTitle={PAGE_TITLES.dashboard}
        description="Your academic activity."
      />

      <div className={clsx('grid gap-2.5 sm:grid-cols-2 sm:gap-3', stats.length > 4 ? 'lg:grid-cols-3 2xl:grid-cols-6' : 'xl:grid-cols-4')}>
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="mt-4 w-full lg:w-1/2">
        <Suspense fallback={<ChartPlaceholder title={FIELD_LABELS.questions} />}>
          <QuestionTypesChart
            mcqs={data.totalMcqs ?? 0}
            shortQuestions={data.totalShortQuestions ?? 0}
            longQuestions={data.totalLongQuestions ?? 0}
          />
        </Suspense>
      </div>
    </div>
  )
}

function ChartPlaceholder({ title }: { title: string }) {
  return (
    <section role="status" className="glass-panel rounded-2xl p-5 sm:p-6">
      <h2 className="text-base font-semibold text-white">{title}</h2>
      <div className="mt-6 h-64 animate-pulse rounded-2xl bg-white/[0.035]" />
      <span className="sr-only">Loading chart…</span>
    </section>
  )
}
