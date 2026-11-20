import { ListChecks } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { PageSpinner } from '@/components/ui/Spinner'
import { FIELD_LABELS } from '@/constants/labels'
import { ERROR_MESSAGES } from '@/constants/messages'
import { ChapterTopicPicker, useChapters, useCurriculumPath, useTopicPicker } from '@/features/curriculum'
import { PAPER_SETTINGS_VARIANTS, PaperSettingsEditor } from '@/features/paper-settings'
import { type PaperSection, QUESTION_LABELS, QuestionMenuDialog } from '@/features/questions'
import { LayoutSidebar } from '@/layouts/components/LayoutSidebar'
import { PageHeader } from '@/layouts/components/PageHeader'
import { type GeneratePaperQuestionsState, paths } from '@/routes/paths'

/**
 * Step five of generating a paper, after the topics are chosen. The layout's sidebar holds the
 * institute's paper settings in place of the navigation. The question menu opens with the
 * chapters and topics beside it, ticked as they were on the chapters step, and adds sections.
 */
export function PaperQuestionsPage() {
  const { board = '', grade = '', subject = '' } = useParams()
  const location = useLocation()
  const [questionMenuOpen, setQuestionMenuOpen] = useState(false)
  // The paper being built, a section per "Add questions" in the menu.
  const [sections, setSections] = useState<PaperSection[]>([])

  // Usually cached from the chapters step, so the menu's sidebar fills at once.
  const path = useCurriculumPath({ board, grade, subject })
  const chapters = useChapters(path.subject?.curriculumId)
  // The topics ticked on the chapters step; none when this page was opened directly or reloaded.
  const { topicIds } = (location.state as GeneratePaperQuestionsState | null) ?? { topicIds: [] }
  const picker = useTopicPicker(chapters.data, topicIds)

  const totalQuestions = sections.reduce((total, section) => total + section.questionIds.length, 0)
  const totalMarks = sections.reduce((total, section) => total + section.questionIds.length * section.marksPerQuestion, 0)

  let topicsPanel

  if (path.notFound) {
    topicsPanel = <Alert>{ERROR_MESSAGES.notFoundInList(path.notFound)}</Alert>
  } else if (path.isPending || chapters.isPending) {
    topicsPanel = <PageSpinner label="Loading chapters…" />
  } else if (path.error || chapters.error) {
    // Reported by the query client's toast, with Try again.
    topicsPanel = null
  } else if (picker.chapters.length === 0) {
    topicsPanel = <p className="text-sm text-gray-500">This subject has no chapters yet.</p>
  } else {
    topicsPanel = <ChapterTopicPicker picker={picker} />
  }

  return (
    <>
      <LayoutSidebar>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Paper settings</h2>
        <PaperSettingsEditor variant={PAPER_SETTINGS_VARIANTS.sidebar} />
      </LayoutSidebar>

      <PageHeader
        title={FIELD_LABELS.questions}
        description={
          sections.length > 0
            ? `${totalQuestions} ${totalQuestions === 1 ? 'question' : 'questions'} · ${totalMarks} ${totalMarks === 1 ? 'mark' : 'marks'}`
            : 'Open the question menu to add questions.'
        }
        backTo={paths.generatePaperChapters(board, grade, subject)}
        actions={
          <Button onClick={() => setQuestionMenuOpen(true)}>
            <ListChecks aria-hidden className="size-4" />
            {QUESTION_LABELS.menu}
          </Button>
        }
      />

      <QuestionMenuDialog
        open={questionMenuOpen}
        onClose={() => setQuestionMenuOpen(false)}
        topicsPanel={topicsPanel}
        topicIds={picker.selected}
        onAddSection={(section) => setSections((current) => [...current, section])}
      />
    </>
  )
}
