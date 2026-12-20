import { GraduationCap } from 'lucide-react'
import { useParams } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { CardGrid } from '@/components/ui/CardGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonogramCard, MonogramCardSkeleton } from '@/components/ui/MonogramCard'
import { ERROR_MESSAGES } from '@/constants/messages'
import { usePastPaperGrades, usePastPaperPath } from '@/features/past-papers'
import { PageHeader } from '@/layouts/components/PageHeader'
import { paths, ROUTES } from '@/routes/paths'
import { firstWord } from '@/utils/format'

/**
 * Step two of browsing past papers: choose a grade the board examines (/past-papers/lahore-board).
 */
export function PastPaperGradesPage() {
  const { board: boardSlug = '' } = useParams()
  const path = usePastPaperPath({ board: boardSlug })
  const grades = usePastPaperGrades(path.board?.id)

  return (
    <>
      <PageHeader
        title="Grades"
        description={path.board ? `${path.board.name} · Choose a grade to continue.` : 'Choose a grade to continue.'}
        backTo={ROUTES.pastPapers}
      />

      {path.notFound ? (
        <Alert>{ERROR_MESSAGES.notFoundInList(path.notFound)}</Alert>
      ) : (
        <CardGrid
          label="Grades"
          items={grades.data}
          isPending={path.isPending || grades.isPending}
          error={path.error ?? grades.error}
          getKey={(grade) => grade.id}
          renderItem={(grade) => (
            <MonogramCard
              title={grade.name}
              monogram={firstWord(grade.name)}
              eyebrow="Grade Level"
              actionLabel="Explore Subjects"
              to={paths.pastPaperSubjects(boardSlug, grade.name)}
            />
          )}
          skeleton={<MonogramCardSkeleton />}
          emptyState={
            <EmptyState
              icon={GraduationCap}
              title="No grades yet"
              description="Grades for this board will appear here once they've been added."
            />
          }
        />
      )}
    </>
  )
}
