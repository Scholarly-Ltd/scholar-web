import { zodResolver } from '@hookform/resolvers/zod'
import { Search, SearchX, Shuffle } from 'lucide-react'
import { type ReactNode, useId, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox, MultiCombobox } from '@/components/ui/Combobox'
import { Dialog } from '@/components/ui/Dialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { SidebarLayout } from '@/components/ui/SidebarLayout'
import { PageSpinner } from '@/components/ui/Spinner'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES, SIDEBAR_SCROLLS } from '@/components/ui/variants'
import { A11Y_LABELS, ACTION_LABELS } from '@/constants/labels'
import { useSelectionSet } from '@/hooks/useSelectionSet'
import { pickRandom } from '@/utils/random'
import { QUESTION_CATEGORIES, QUESTION_LABELS, QUESTION_TYPES } from '../constants'
import { useQuestionSearch } from '../hooks/useQuestionSearch'
import type { PaperSection, QuestionCategory, QuestionSearch, QuestionType } from '../types/question.types'
import { QuestionCard } from './QuestionCard'

const count = (label: string) =>
  z
    .number({ error: 'Enter a number.' })
    .int('Use a whole number.')
    .min(1, `${label} must be at least 1.`)
    .max(500, `${label} must be 500 or fewer.`)

const filtersSchema = z.object({
  type: z.enum(QUESTION_TYPES.map((choice) => choice.value) as [QuestionType, ...QuestionType[]]),
  categories: z.array(z.string()),
  required: count('Required questions'),
  marks: count('Marks'),
})

type Filters = z.infer<typeof filtersSchema>

// As the MVC menu starts: MCQs from the exercises, five questions at one mark each.
const DEFAULT_FILTERS: Filters = { type: 'Mcq', categories: ['Exercise'], required: 5, marks: 1 }

const CATEGORY_OPTIONS = QUESTION_CATEGORIES.map(({ value, label }) => ({ value, label }))

interface QuestionMenuDialogProps {
  open: boolean
  onClose: () => void
  // The chapters and topics to search, shown in the sidebar (the page owns them).
  topicsPanel: ReactNode
  topicIds: ReadonlySet<number>
  // Called with each section the user adds; the menu stays open for the next one.
  onAddSection: (section: PaperSection) => void
}

/**
 * The question menu of the paper builder (the MVC generate-test page's): tick topics on the
 * left; on the right choose a type, sources, how many and the marks each, search, pick (or
 * pick at random) and add them to the paper as a section.
 */
export function QuestionMenuDialog({ open, onClose, topicsPanel, topicIds, onAddSection }: QuestionMenuDialogProps) {
  const fieldId = useId()
  const id = (name: keyof Filters) => `${fieldId}-${name}`

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Filters>({ resolver: zodResolver(filtersSchema), defaultValues: DEFAULT_FILTERS })

  // The last search asked for; the results stay put while the filters change until Search again.
  const [search, setSearch] = useState<QuestionSearch | null>(null)
  const results = useQuestionSearch(search)
  const questions = results.data ?? []
  const picks = useSelectionSet<number>()

  const hasTopics = topicIds.size > 0

  const runSearch = handleSubmit(({ type, categories }) => {
    picks.clear()
    // Sorted, so the same choice is the same cache entry however it was ticked.
    setSearch({ topicIds: [...topicIds].sort((a, b) => a - b), type, categories: categories as QuestionCategory[] })
  })

  const randomSelect = handleSubmit(({ required }) => {
    picks.replace(
      pickRandom(
        questions.map((question) => question.id),
        required,
      ),
    )
  })

  const addSection = handleSubmit(({ marks }) => {
    if (!search) {
      return
    }

    // In the order they're listed, and of the type that was searched (the filter may have changed since).
    const questionIds = questions.filter((question) => picks.selected.has(question.id)).map((question) => question.id)
    onAddSection({ type: search.type, marksPerQuestion: marks, questionIds })
    toast.success(`Added ${questionIds.length} ${questionIds.length === 1 ? 'question' : 'questions'} to the paper`)

    // Ready for the next section, as the MVC menu does.
    picks.clear()
    setSearch(null)
  })

  let resultsContent

  if (search === null) {
    resultsContent = (
      <EmptyState
        icon={Search}
        title={hasTopics ? 'Search for questions' : 'Choose topics first'}
        description={hasTopics ? 'Set the filters above, then search.' : 'Tick at least one chapter or topic on the left.'}
      />
    )
  } else if (results.isPending) {
    resultsContent = <PageSpinner label="Searching…" />
  } else if (results.error) {
    // Reported by the query client's toast, with Try again.
    resultsContent = null
  } else if (questions.length === 0) {
    resultsContent = <EmptyState icon={SearchX} title="No questions found" description="Try more sources or other topics." />
  } else {
    resultsContent = (
      <ul className="space-y-2">
        {questions.map((question) => (
          <li key={question.id}>
            <QuestionCard
              question={question}
              selected={picks.selected.has(question.id)}
              onSelectedChange={(selected) => picks.setSelectedMany([question.id], selected)}
            />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <Dialog
      open={open}
      size={DIALOG_SIZES.xl}
      flush
      title={QUESTION_LABELS.menu}
      onClose={onClose}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={onClose}>
            {ACTION_LABELS.close}
          </Button>
          <Button onClick={addSection} disabled={picks.selected.size === 0}>
            Add questions
          </Button>
        </>
      }
    >
      {/* The sidebar scrolls on its own; beside it the filters stay put and only the questions scroll. */}
      <SidebarLayout sidebarLabel="Chapters and topics" sidebar={topicsPanel} scroll={SIDEBAR_SCROLLS.content}>
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <form onSubmit={runSearch} noValidate className="@container shrink-0 space-y-3">
            <div className="grid gap-3 @lg:grid-cols-2 @3xl:grid-cols-4">
              <FormField label="Question type" htmlFor={id('type')} error={errors.type?.message}>
                <Controller
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <Combobox
                      id={id('type')}
                      ref={field.ref}
                      options={QUESTION_TYPES}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      // A search is always for one type.
                      clearable={false}
                      invalid={!!errors.type}
                      placeholder="Search type"
                      emptyMessage="No types match"
                    />
                  )}
                />
              </FormField>

              <FormField label="Question source" htmlFor={id('categories')} error={errors.categories?.message}>
                <Controller
                  control={control}
                  name="categories"
                  render={({ field }) => (
                    <MultiCombobox
                      id={id('categories')}
                      ref={field.ref}
                      options={CATEGORY_OPTIONS}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      // None picked searches every source, as the API does.
                      placeholder={field.value.length === 0 ? 'All sources' : 'Add a source'}
                      emptyMessage="No sources match"
                    />
                  )}
                />
              </FormField>

              <FormField label="Required questions" htmlFor={id('required')} error={errors.required?.message}>
                <Input
                  id={id('required')}
                  type="number"
                  min={1}
                  inputMode="numeric"
                  invalid={!!errors.required}
                  {...register('required', { valueAsNumber: true })}
                />
              </FormField>

              <FormField label="Each question marks" htmlFor={id('marks')} error={errors.marks?.message}>
                <Input
                  id={id('marks')}
                  type="number"
                  min={1}
                  inputMode="numeric"
                  invalid={!!errors.marks}
                  {...register('marks', { valueAsNumber: true })}
                />
              </FormField>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={!hasTopics} loading={results.isFetching}>
                <Search aria-hidden className="size-4" />
                Search questions
              </Button>
              <Button variant={BUTTON_VARIANTS.secondary} onClick={randomSelect} disabled={questions.length === 0}>
                <Shuffle aria-hidden className="size-4" />
                Random select
              </Button>
              <p role="status" className="ml-auto text-sm text-gray-500">
                {A11Y_LABELS.selected} {picks.selected.size} {picks.selected.size === 1 ? 'question' : 'questions'}
              </p>
            </div>
          </form>

          {/* p-0.5 so a picked card's ring isn't clipped at the edges of the scrolling area. */}
          <div className="@container relative min-h-0 flex-1 overflow-y-auto p-0.5">{resultsContent}</div>
        </div>
      </SidebarLayout>
    </Dialog>
  )
}
