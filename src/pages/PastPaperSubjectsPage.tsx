import { BookOpenCheck } from 'lucide-react'
import { useParams } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { CardGrid } from '@/components/ui/CardGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonogramCard, MonogramCardSkeleton } from '@/components/ui/MonogramCard'
import { FIELD_LABELS, PAGE_TITLES } from '@/constants/labels'
import { ERROR_MESSAGES } from '@/constants/messages'
import { usePastPaperPath, usePastPaperSubjects } from '@/features/past-papers'
import { PageHeader } from '@/layouts/components/PageHeader'
import { paths } from '@/routes/paths'

/**
 * Step three of browsing past papers: choose a subject (/past-papers/lahore-board/10th).
 */
export function PastPaperSubjectsPage() {
  const { board: boardSlug = '', grade: gradeSlug = '' } = useParams()
  const path = usePastPaperPath({ board: boardSlug, grade: gradeSlug })
  const subjects = usePastPaperSubjects(path.board?.id, path.grade?.id)

  const context = path.board && path.grade ? `${path.board.name} · ${path.grade.name} · ` : ''

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.subjects}
        description={`${context}Choose a subject to see its past papers.`}
        backTo={paths.pastPaperGrades(boardSlug)}
      />

      {path.notFound ? (
        <Alert>{ERROR_MESSAGES.notFoundInList(path.notFound)}</Alert>
      ) : (
        <CardGrid
          label={FIELD_LABELS.subjects}
          items={subjects.data}
          isPending={path.isPending || subjects.isPending}
          error={path.error ?? subjects.error}
          getKey={(subject) => subject.curriculumId}
          renderItem={(subject) => (
            <MonogramCard
              title={subject.subjectName}
              eyebrow="Subject"
              actionLabel="View Past Papers"
              to={paths.pastPaperList(boardSlug, gradeSlug, subject.subjectName)}
            />
          )}
          skeleton={<MonogramCardSkeleton />}
          emptyState={
            <EmptyState
              icon={BookOpenCheck}
              title="No subjects yet"
              description="Subjects for this grade will appear here once they've been added."
            />
          }
        />
      )}
    </>
  )
}
