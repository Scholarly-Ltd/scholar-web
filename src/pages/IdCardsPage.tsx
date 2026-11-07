import { IdCard as IdCardIcon, Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { EmptyState } from '@/components/ui/EmptyState'
import { FormField } from '@/components/ui/FormField'
import { PageSpinner } from '@/components/ui/Spinner'
import { type IdCardRequest, IdCardView, useIdCards, useIdCardSections, useIdCardStudents } from '@/features/id-cards'
import { toOptions, useClassOptions, useInstituteOptions } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'

// Each choice narrows the next, so changing one clears the ones after it.
const FILTER_ORDER = ['instituteId', 'classId', 'section', 'studentId'] as const

type Filter = (typeof FILTER_ORDER)[number]

type FilterValues = Record<Filter, string>

const NO_FILTERS: FilterValues = { instituteId: '', classId: '', section: '', studentId: '' }

export function IdCardsPage() {
  const { isSuperAdmin } = usePermissions()

  const [values, setValues] = useState<FilterValues>(NO_FILTERS)
  // What Generate last asked for; the cards stay put while the filters change until it's pressed again.
  const [request, setRequest] = useState<IdCardRequest | null>(null)

  const instituteId = Number(values.instituteId) || undefined
  const classId = Number(values.classId) || undefined
  const section = values.section || undefined
  const studentId = Number(values.studentId) || undefined
  // A super admin's lists belong to the institute they pick; everyone else's to their own.
  const scopeId = isSuperAdmin ? instituteId : undefined
  const instituteChosen = !isSuperAdmin || instituteId !== undefined

  const institutes = useInstituteOptions(isSuperAdmin)
  const classes = useClassOptions(scopeId, instituteChosen)
  const sections = useIdCardSections(classId, scopeId)
  const students = useIdCardStudents(classId, section, scopeId)
  const cards = useIdCards(request)

  const instituteOptions = useMemo(() => toOptions(institutes.data), [institutes.data])
  const classOptions = useMemo(() => toOptions(classes.data), [classes.data])
  const sectionOptions = useMemo(() => sections.data?.map((name) => ({ value: name, label: name })), [sections.data])
  const studentOptions = useMemo(() => toOptions(students.data), [students.data])

  const choose = (filter: Filter, value: string) =>
    setValues((current) => {
      const next = { ...current, [filter]: value }

      for (const later of FILTER_ORDER.slice(FILTER_ORDER.indexOf(filter) + 1)) {
        next[later] = ''
      }

      return next
    })

  const generate = () => {
    if (classId !== undefined) {
      setRequest({ instituteId: scopeId, classId, section, studentId })
    }
  }

  let results = null

  if (request !== null) {
    if (cards.isPending) {
      results = <PageSpinner label="Generating cards…" />
    } else if (cards.error) {
      // Reported by the query client's toast, with Try again.
      results = null
    } else if (cards.data.length === 0) {
      results = (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white">
          <EmptyState icon={IdCardIcon} title="No students found" description="No active students match these filters." />
        </div>
      )
    } else {
      results = (
        <section aria-label="Generated ID cards">
          <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
            <p className="text-sm text-gray-600">
              {cards.data.length} {cards.data.length === 1 ? 'card' : 'cards'}
            </p>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer aria-hidden className="size-4" />
              Print
            </Button>
          </div>
          <div className="flex flex-wrap justify-center gap-6 rounded-xl bg-gray-100 p-6 print:block print:space-y-4 print:bg-white print:p-0">
            {cards.data.map((card) => (
              <IdCardView key={card.studentId} card={card} />
            ))}
          </div>
        </section>
      )
    }
  }

  return (
    <>
      <div className="print:hidden">
        <PageHeader title="ID Cards" description="Generate and print student ID cards." />

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
          {/* The dropdowns and Generate share one row: five columns with the institute, four without. */}
          <div className={isSuperAdmin ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-5' : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'}>
            {isSuperAdmin && (
              <FormField label="Institute" htmlFor="id-card-institute" required>
                <Combobox
                  id="id-card-institute"
                  options={instituteOptions}
                  value={values.instituteId}
                  onValueChange={(value) => choose('instituteId', value)}
                  loading={institutes.isPending}
                  placeholder="Search institute"
                  emptyMessage="No institutes match"
                />
              </FormField>
            )}

            <FormField label="Class" htmlFor="id-card-class" required>
              <Combobox
                id="id-card-class"
                options={classOptions}
                value={values.classId}
                onValueChange={(value) => choose('classId', value)}
                disabled={!instituteChosen}
                loading={instituteChosen && classes.isPending}
                placeholder={instituteChosen ? 'Search class' : 'Select an institute first'}
                emptyMessage="No classes match"
              />
            </FormField>

            <FormField label="Section" htmlFor="id-card-section">
              <Combobox
                id="id-card-section"
                options={sectionOptions}
                value={values.section}
                onValueChange={(value) => choose('section', value)}
                disabled={classId === undefined}
                loading={classId !== undefined && sections.isPending}
                placeholder={classId === undefined ? 'Select a class first' : 'All sections'}
                emptyMessage={sectionOptions?.length === 0 ? 'This class has no sections.' : 'No sections match'}
              />
            </FormField>

            <FormField label="Student" htmlFor="id-card-student">
              <Combobox
                id="id-card-student"
                options={studentOptions}
                value={values.studentId}
                onValueChange={(value) => choose('studentId', value)}
                disabled={classId === undefined}
                loading={classId !== undefined && students.isPending}
                placeholder={classId === undefined ? 'Select a class first' : 'All students'}
                emptyMessage={studentOptions?.length === 0 ? 'No students in this class.' : 'No students match'}
              />
            </FormField>

            {/* Bottom-aligned, so the button lines up with the fields under their labels. */}
            <div className="flex items-end">
              <Button
                className="w-full"
                onClick={generate}
                disabled={classId === undefined}
                loading={request !== null && cards.isFetching}
              >
                <IdCardIcon aria-hidden className="size-4" />
                Generate
              </Button>
            </div>
          </div>
        </div>
      </div>

      {results}
    </>
  )
}
