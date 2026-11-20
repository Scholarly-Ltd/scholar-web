import { zodResolver } from '@hookform/resolvers/zod'
import { functionalUpdate, type OnChangeFn, type RowSelectionState } from '@tanstack/react-table'
import { BookOpenCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { DataTable, type DataTableState, useDataTableState } from '@/components/data-table'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Combobox } from '@/components/ui/Combobox'
import { EmptyState } from '@/components/ui/EmptyState'
import { FormField } from '@/components/ui/FormField'
import { StickyActionBar } from '@/components/ui/StickyActionBar'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS } from '@/components/ui/variants'
import { ACTION_LABELS, FIELD_LABELS, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import { toOptions, useSubjectGroupOptions } from '@/features/lookups'
import { useSaveTestGroupTest, useTestGroupTest } from '../hooks/useTestGroupTest'
import type { TestGroupTest, TestSubjectRow } from '../types/testGroup.types'
import { type AddTestForm as AddTestValues, addTestSchema, marksKey } from '../utils/addTestSchema'
import { testSubjectColumns } from './testSubjectColumns'

const FORM_ID = 'add-test-form'

interface AddTestFormProps {
  testGroupId: number
  instituteId: number
  onDone: () => void
}

/**
 * Adds a subject group's test to a test group: which of its sections sit the test, and which of
 * its subjects (with marks) it covers. Picking a subject group that already has a test edits it.
 */
export function AddTestForm({ testGroupId, instituteId, onDone }: AddTestFormProps) {
  const [subjectGroupId, setSubjectGroupId] = useState('')
  const subjectGroups = useSubjectGroupOptions(instituteId)
  const subjectGroupOptions = useMemo(() => toOptions(subjectGroups.data), [subjectGroups.data])

  const selectedId = Number(subjectGroupId) || undefined
  const test = useTestGroupTest(testGroupId, selectedId)
  const tableState = useDataTableState()

  return (
    <div className="flex flex-1 flex-col gap-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="max-w-md">
          <FormField label="Subject group" htmlFor="test-subject-group" required>
            <Combobox
              id="test-subject-group"
              options={subjectGroupOptions}
              value={subjectGroupId}
              onValueChange={setSubjectGroupId}
              loading={subjectGroups.isPending}
              placeholder={SEARCH_PLACEHOLDERS.subjectGroup}
              emptyMessage={
                subjectGroupOptions?.length === 0 ? 'No subject groups yet. Add one on the Subject Groups page.' : 'No subject groups match'
              }
            />
          </FormField>
        </div>
      </section>

      {selectedId !== undefined && test.data ? (
        <TestCoverageForm key={selectedId} testGroupId={testGroupId} test={test.data} tableState={tableState} onDone={onDone} />
      ) : (
        <>
          <SubjectsTable
            subjects={undefined}
            loading={selectedId !== undefined && test.isPending}
            error={test.error}
            state={tableState}
            emptyMessage="Select a subject group to choose its subjects."
          />
          <FormFooter saving={false} canSave={false} onCancel={onDone} />
        </>
      )}
    </div>
  )
}

interface TestCoverageFormProps {
  testGroupId: number
  test: TestGroupTest
  tableState: DataTableState
  onDone: () => void
}

function TestCoverageForm({ testGroupId, test, tableState, onDone }: TestCoverageFormProps) {
  const sections = test.sections ?? []
  const subjects = test.subjects ?? []
  const alreadyAdded = sections.some((section) => section.isIncluded) || subjects.some((subject) => subject.isIncluded)

  const saveTest = useSaveTestGroupTest()

  const form = useForm<AddTestValues>({
    resolver: zodResolver(addTestSchema),
    defaultValues: {
      sectionIds: sections.filter((section) => section.isIncluded).map((section) => String(section.id)),
      subjectIds: subjects.filter((subject) => subject.isIncluded).map((subject) => String(subject.subjectId)),
      marks: Object.fromEntries(
        subjects.map((subject) => [
          marksKey(subject.subjectId ?? 0),
          {
            maxMarks: subject.maxMarks == null ? '' : String(subject.maxMarks),
            passingMarks: subject.passingMarks == null ? '' : String(subject.passingMarks),
          },
        ]),
      ),
    },
  })
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitted, isSubmitting },
  } = form

  // The table's checkboxes are the form's subjectIds.
  const subjectIds = useWatch({ control, name: 'subjectIds' })
  const rowSelection = useMemo<RowSelectionState>(() => Object.fromEntries(subjectIds.map((id) => [id, true])), [subjectIds])
  const onRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    const next = functionalUpdate(updater, rowSelection)

    setValue(
      'subjectIds',
      Object.keys(next).filter((id) => next[id]),
      { shouldValidate: isSubmitted },
    )
  }

  const toMarks = (value: string | undefined) => (value ? Number(value) : null)

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveTest.mutateAsync({
        testGroupId,
        subjectGroupId: test.subjectGroupId!,
        body: {
          sectionIds: values.sectionIds.map(Number),
          subjects: values.subjectIds.map((id) => {
            const marks = values.marks[marksKey(Number(id))]

            return { subjectId: Number(id), maxMarks: toMarks(marks?.maxMarks), passingMarks: toMarks(marks?.passingMarks) }
          }),
        },
      })
      onDone()
    } catch (error) {
      toast.error(error)
    }
  })

  return (
    <FormProvider {...form}>
      <form id={FORM_ID} onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-6">
        {alreadyAdded && (
          <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">
            {test.subjectGroupName} already has a test in this group. Saving replaces it.
          </p>
        )}

        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-gray-700">
              {FIELD_LABELS.sections} <span className="text-red-600">*</span>
            </legend>
            {sections.length === 0 ? (
              <p className="text-sm text-gray-500">This subject group has no sections.</p>
            ) : (
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {sections.map((section) => (
                  <label key={section.id} className="flex items-center gap-2 text-sm text-gray-700">
                    <Checkbox value={String(section.id)} {...register('sectionIds')} />
                    {section.name}
                  </label>
                ))}
              </div>
            )}
            {errors.sectionIds?.message && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                {errors.sectionIds.message}
              </p>
            )}
          </fieldset>
        </section>

        <div className="flex flex-1 flex-col gap-2">
          <SubjectsTable
            subjects={subjects}
            state={tableState}
            rowSelection={rowSelection}
            onRowSelectionChange={onRowSelectionChange}
            emptyMessage="This subject group has no subjects."
          />
          {errors.subjectIds?.message && (
            <p role="alert" className="text-xs text-red-600">
              {errors.subjectIds.message}
            </p>
          )}
        </div>

        <FormFooter saving={isSubmitting} canSave onCancel={onDone} />
      </form>
    </FormProvider>
  )
}

interface SubjectsTableProps {
  subjects: TestSubjectRow[] | undefined
  state: DataTableState
  loading?: boolean
  error?: unknown
  rowSelection?: RowSelectionState
  onRowSelectionChange?: OnChangeFn<RowSelectionState>
  emptyMessage: string
}

// The subject group's subjects, loaded whole: tick a row to put the subject in the test.
function SubjectsTable({
  subjects,
  state,
  loading = false,
  error = null,
  rowSelection,
  onRowSelectionChange,
  emptyMessage,
}: SubjectsTableProps) {
  const query = {
    data: { items: subjects ?? [], totalCount: subjects?.length ?? 0 },
    isPending: loading,
    isFetching: false,
    isPlaceholderData: false,
    error,
    refetch: () => undefined,
  }

  return (
    <DataTable
      label={FIELD_LABELS.subjects}
      columns={testSubjectColumns}
      query={query}
      state={state}
      getRowId={(subject) => String(subject.subjectId)}
      searchable={false}
      paginated={false}
      selectable
      rowSelection={rowSelection}
      onRowSelectionChange={onRowSelectionChange}
      emptyState={<EmptyState icon={BookOpenCheck} title="No subjects to show" description={emptyMessage} />}
    />
  )
}

function FormFooter({ saving, canSave, onCancel }: { saving: boolean; canSave: boolean; onCancel: () => void }) {
  return (
    <StickyActionBar>
      <Button variant={BUTTON_VARIANTS.secondary} onClick={onCancel} disabled={saving}>
        {ACTION_LABELS.cancel}
      </Button>
      <Button type="submit" form={FORM_ID} loading={saving} disabled={!canSave}>
        Save test
      </Button>
    </StickyActionBar>
  )
}
