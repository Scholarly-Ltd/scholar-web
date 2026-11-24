import { FileText } from 'lucide-react'
import { useMemo } from 'react'
import { DataTableSearch, deleteConfirmation, useDataTableState } from '@/components/data-table'
import { CardGrid } from '@/components/ui/CardGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import { ENTITIES, PAGE_TITLES } from '@/constants/labels'
import { LoadMoreTrigger, PaperCard, PaperCardSkeleton, type PaperListItem, useDeletePaper, usePapers } from '@/features/papers'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'

export function PapersPage() {
  const { seesAllInstitutes } = usePermissions()

  // Only the search is used: it stays in the URL. Papers load as the list is scrolled, not by page.
  const { search, onSearchChange, isFiltered } = useDataTableState()
  const papers = usePapers(search)
  const deletePaper = useDeletePaper()
  const { confirm, dialog } = useConfirm()

  const items = useMemo(() => papers.data?.pages.flatMap((page) => page.items ?? []), [papers.data])
  const totalCount = papers.data?.pages[0]?.totalCount ?? 0
  const loadedBatches = papers.data?.pages.length ?? 0

  // Any signed-in user may delete a paper of their institute.
  const confirmDelete = (paper: PaperListItem) =>
    confirm(deleteConfirmation({ entity: ENTITIES.paper, name: paper.title, run: () => deletePaper.mutateAsync(paper.id!) }))

  return (
    <>
      <PageHeader
        title={PAGE_TITLES.savedPapers}
        description={papers.data ? `${totalCount} ${totalCount === 1 ? 'paper' : 'papers'}${isFiltered ? ' found' : ' saved'}` : undefined}
      />

      {/* Newest first: the API's default order. */}
      <div className="mb-4 flex">
        <DataTableSearch value={search} onChange={onSearchChange} placeholder="Search title or subject" />
      </div>

      <CardGrid
        label="Saved papers"
        items={items}
        isPending={papers.isPending}
        stale={papers.isPlaceholderData}
        // Once some papers are showing, a failed batch is reported below them instead.
        error={papers.data ? null : papers.error}
        getKey={(paper) => paper.id!}
        renderItem={(paper) => <PaperCard paper={paper} onDelete={() => confirmDelete(paper)} showInstitute={seesAllInstitutes} />}
        skeleton={<PaperCardSkeleton />}
        skeletonCount={6}
        // A paper card holds more than a board's, so it gets fewer, wider columns.
        columns="sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        emptyState={
          <EmptyState
            icon={FileText}
            title={isFiltered ? 'No papers match your search' : 'No saved papers yet'}
            description={isFiltered ? 'Try a different title or subject.' : 'Papers you generate and save appear here.'}
          />
        }
      />

      {/* A failed batch is reported by the query client's toast, with Try again. */}
      {papers.isFetchNextPageError ? null : papers.isFetchingNextPage ? (
        <div role="status" className="flex items-center justify-center gap-2 py-6 text-sm text-gray-500">
          <Spinner className="size-4" />
          Loading more papers…
        </div>
      ) : (
        papers.hasNextPage && !papers.isPlaceholderData && <LoadMoreTrigger key={loadedBatches} onVisible={() => papers.fetchNextPage()} />
      )}

      {dialog}
    </>
  )
}
