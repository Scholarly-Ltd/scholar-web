import { useMemo, useState } from 'react'
import type { Chapter } from '../types/curriculum.types'
import { useSelectionSet } from '@/hooks/useSelectionSet'


/**
 * The state behind a <ChapterTopicPicker>: which topics are ticked and which chapters are open.
 * The page holds it, so it can use the selection itself (Next, the paper's questions) and drive
 * the picker from elsewhere (an "Expand all" button in its header).
 *
 * Every chapter starts open. Only the closed ones are tracked, so that's true before they load.
 */
export function useTopicPicker(chapters: readonly Chapter[] | undefined, initialTopicIds: Iterable<number> = []) {
  // Ticked or unticked together: one topic, a chapter's or all of them.
  const { selected, setSelectedMany: setTopicsSelected } = useSelectionSet(initialTopicIds)
  const [closedChapters, setClosedChapters] = useState<ReadonlySet<number>>(new Set())

  const chapterIds = useMemo(() => chapters?.map((chapter) => chapter.id) ?? [], [chapters])
  const topicIds = useMemo(() => chapters?.flatMap((chapter) => chapter.topics.map((topic) => topic.id)) ?? [], [chapters])

  const allOpen = closedChapters.size === 0

  return {
    chapters: chapters ?? [],
    topicIds,
    selected,
    // Of the loaded chapters' topics; `selected` may hold ids from before they loaded.
    selectedCount: topicIds.filter((id) => selected.has(id)).length,
    setTopicsSelected,

    openChapters: chapterIds.filter((id) => !closedChapters.has(id)),
    setOpenChapters: (open: readonly number[]) => setClosedChapters(new Set(chapterIds.filter((id) => !open.includes(id)))),
    allOpen,
    toggleAll: () => setClosedChapters(new Set(allOpen ? chapterIds : [])),
  }
}

export type TopicPicker = ReturnType<typeof useTopicPicker>
