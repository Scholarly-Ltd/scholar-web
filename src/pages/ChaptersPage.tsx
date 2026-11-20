import { ArrowRight, BookOpen } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { StickyActionBar } from '@/components/ui/StickyActionBar'
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/ui/variants'
import { ERROR_MESSAGES } from '@/constants/messages'
import { ChapterTopicPicker, useChapters, useCurriculumPath, useTopicPicker } from '@/features/curriculum'
import { PageHeader } from '@/layouts/components/PageHeader'
import { type GeneratePaperQuestionsState, paths } from '@/routes/paths'

const SKELETON_ROWS = 5

/**
 * Step four of generating a paper: the chosen subject's chapters, each opening to its topics, which
 * are ticked to choose what the paper covers (/generate-paper/pectaa/9th/physics).
 */
export function ChaptersPage() {
  const { board: boardSlug = '', grade: gradeSlug = '', subject: subjectSlug = '' } = useParams()
  const navigate = useNavigate()
  const path = useCurriculumPath({ board: boardSlug, grade: gradeSlug, subject: subjectSlug })
  const chapters = useChapters(path.subject?.curriculumId)
  const picker = useTopicPicker(chapters.data)

  const goToQuestions = () => {
    const state: GeneratePaperQuestionsState = { topicIds: [...picker.selected] }
    navigate(paths.generatePaperQuestions(boardSlug, gradeSlug, subjectSlug), { state })
  }

  let content

  if (path.notFound) {
    content = <Alert>{ERROR_MESSAGES.notFoundInList(path.notFound)}</Alert>
  } else if (path.isPending || chapters.isPending) {
    content = (
      <div role="status" aria-label="Loading chapters" className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className="flex items-center gap-3 px-5 py-4">
            <div className="size-9 animate-pulse rounded-lg bg-gray-100" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-16 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    )
  } else if (path.error || chapters.error) {
    // Reported by the query client's toast, with Try again.
    content = null
  } else if (chapters.data.length === 0) {
    content = (
      <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white">
        <EmptyState
          icon={BookOpen}
          title="No chapters yet"
          description="Chapters for this subject will appear here once they've been added."
        />
      </div>
    )
  } else {
    content = (
      <>
        <ChapterTopicPicker picker={picker} />

        {/* Pinned to the bottom of the page while there's a choice to carry on with. */}
        {picker.selectedCount > 0 && (
          <StickyActionBar className="mt-6">
            <p className="mr-auto text-sm text-gray-600">
              {picker.selectedCount} {picker.selectedCount === 1 ? 'topic' : 'topics'} selected
            </p>
            <Button onClick={goToQuestions}>
              Next
              <ArrowRight aria-hidden className="size-4" />
            </Button>
          </StickyActionBar>
        )}
      </>
    )
  }

  return (
    <>
      <PageHeader
        title={path.subject?.subjectName ?? 'Chapters'}
        description={[
          path.board?.name,
          path.grade?.name,
          picker.selected.size > 0
            ? `${picker.selected.size} ${picker.selected.size === 1 ? 'topic' : 'topics'} selected`
            : 'Choose the topics to cover',
        ]
          .filter(Boolean)
          .join(' · ')}
        backTo={paths.generatePaperSubjects(boardSlug, gradeSlug)}
        actions={
          picker.chapters.length > 0 && (
            <Button variant={BUTTON_VARIANTS.secondary} size={BUTTON_SIZES.sm} onClick={picker.toggleAll}>
              {picker.allOpen ? 'Collapse all' : 'Expand all'}
            </Button>
          )
        }
      />
      {content}
    </>
  )
}
