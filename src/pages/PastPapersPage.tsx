import { Building2 } from 'lucide-react'
import { CardGrid } from '@/components/ui/CardGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonogramCard, MonogramCardSkeleton } from '@/components/ui/MonogramCard'
import { PAGE_TITLES } from '@/constants/labels'
import { usePastPaperBoards } from '@/features/past-papers'
import { PageHeader } from '@/layouts/components/PageHeader'
import { paths } from '@/routes/paths'

/**
 * Step one of browsing past papers: choose the examination board.
 */
export function PastPapersPage() {
  const boards = usePastPaperBoards()

  return (
    <>
      <PageHeader title={PAGE_TITLES.pastPapers} description="Choose an examination board to browse its past papers." />

      <CardGrid
        label="Examination boards"
        items={boards.data}
        isPending={boards.isPending}
        error={boards.error}
        getKey={(board) => board.id}
        renderItem={(board) => (
          <MonogramCard
            title={board.name}
            eyebrow="Examination Board"
            actionLabel="Explore Grades"
            to={paths.pastPaperGrades(board.name)}
          />
        )}
        skeleton={<MonogramCardSkeleton />}
        emptyState={
          <EmptyState icon={Building2} title="No boards yet" description="Examination boards will appear here once they've been added." />
        }
      />
    </>
  )
}
