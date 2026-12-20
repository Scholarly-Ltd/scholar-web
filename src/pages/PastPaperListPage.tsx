import { FileStack, Upload } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { deleteConfirmation } from '@/components/data-table'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { CardGrid } from '@/components/ui/CardGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { ENTITIES } from '@/constants/labels'
import { ERROR_MESSAGES } from '@/constants/messages'
import {
  type PastPaper,
  PastPaperCard,
  PastPaperCardSkeleton,
  UploadPastPaperDialog,
  useDeletePastPaper,
  usePastPaperPath,
  usePastPapers,
} from '@/features/past-papers'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'
import { paths } from '@/routes/paths'

/**
 * Step four of browsing past papers: the papers a board set for one subject
 * (/past-papers/lahore-board/10th/physics). Super admins upload and delete them here.
 */
export function PastPaperListPage() {
  const { board: boardSlug = '', grade: gradeSlug = '', subject: subjectSlug = '' } = useParams()
  const { isSuperAdmin } = usePermissions()
  const path = usePastPaperPath({ board: boardSlug, grade: gradeSlug, subject: subjectSlug })
  const papers = usePastPapers(path.board?.id, path.subject?.curriculumId)
  const deletePaper = useDeletePastPaper()
  const { confirm, dialog } = useConfirm()
  const [isUploading, setIsUploading] = useState(false)

  const { board, grade, subject } = path
  const count = papers.data?.length ?? 0

  const confirmDelete = (paper: PastPaper) =>
    confirm(deleteConfirmation({ entity: ENTITIES.pastPaper, name: paper.title, run: () => deletePaper.mutateAsync(paper.id) }))

  return (
    <>
      <PageHeader
        title={subject ? `${subject.subjectName} Past Papers` : 'Past Papers'}
        description={
          board && grade
            ? `${board.name} · ${grade.name}${papers.data ? ` · ${count} ${count === 1 ? 'paper' : 'papers'}` : ''}`
            : undefined
        }
        backTo={paths.pastPaperSubjects(boardSlug, gradeSlug)}
        actions={
          isSuperAdmin &&
          board &&
          grade &&
          subject && (
            <Button onClick={() => setIsUploading(true)}>
              <Upload aria-hidden className="size-4" />
              Upload past paper
            </Button>
          )
        }
      />

      {path.notFound ? (
        <Alert>{ERROR_MESSAGES.notFoundInList(path.notFound)}</Alert>
      ) : (
        <CardGrid
          label="Past papers"
          items={papers.data}
          isPending={path.isPending || papers.isPending}
          error={path.error ?? papers.error}
          getKey={(paper) => paper.id}
          renderItem={(paper) => <PastPaperCard paper={paper} onDelete={isSuperAdmin ? () => confirmDelete(paper) : undefined} />}
          skeleton={<PastPaperCardSkeleton />}
          columns="sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
          emptyState={
            <EmptyState
              icon={FileStack}
              title="No past papers yet"
              description={
                isSuperAdmin
                  ? 'Upload the first past paper for this subject.'
                  : 'Past papers for this subject will appear here once uploaded.'
              }
            />
          }
        />
      )}

      {isUploading && board && grade && subject && (
        <UploadPastPaperDialog examBoard={board} gradeName={grade.name} subject={subject} onClose={() => setIsUploading(false)} />
      )}
      {dialog}
    </>
  )
}
