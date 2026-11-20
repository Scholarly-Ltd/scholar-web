import { BookOpenCheck } from 'lucide-react'
import { useParams } from 'react-router'
import { Alert } from '@/components/ui/Alert'
import { CardGrid } from '@/components/ui/CardGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonogramCard, MonogramCardSkeleton } from '@/components/ui/MonogramCard'
import { FIELD_LABELS, PAGE_TITLES } from '@/constants/labels'
import { ERROR_MESSAGES } from '@/constants/messages'
import { useCurriculumPath, useSubjects } from '@/features/curriculum'
import { PageHeader } from '@/layouts/components/PageHeader'
import { paths } from '@/routes/paths'

/**
 * Step three of generating a paper: choose a subject of the chosen board and grade
 * (/generate-paper/pectaa/9th).
 */
export function GradeSubjectsPage() {
  const { board: boardSlug = '', grade: gradeSlug = '' } = useParams()
  const path = useCurriculumPath({ board: boardSlug, grade: gradeSlug })
  const subjects = useSubjects(path.board?.id, path.grade?.id)

  return (
    <>
      <PageHeader title={PAGE_TITLES.subjects} description="Choose a subject to continue." backTo={paths.generatePaperGrades(boardSlug)} />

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
              actionLabel="Explore Chapters"
              to={paths.generatePaperChapters(boardSlug, gradeSlug, subject.subjectName)}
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
