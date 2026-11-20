import { useId } from 'react'
import { Accordion, AccordionItem } from '@/components/ui/Accordion'
import { Checkbox, SelectAllCheckbox } from '@/components/ui/Checkbox'
import type { TopicPicker } from '../hooks/useTopicPicker'

/**
 * A subject's chapters as an accordion, each opening to its topics, which are ticked to choose
 * what a paper covers; a chapter's checkbox ticks all its topics, and the one on top every topic.
 * The state comes from useTopicPicker, held by the page.
 */
export function ChapterTopicPicker({ picker }: { picker: TopicPicker }) {
  const selectAllId = useId()
  const { chapters, topicIds, selected, selectedCount, setTopicsSelected } = picker

  return (
    <>
      {topicIds.length > 0 && (
        <div className="glass-pill mb-5 flex w-fit items-center gap-3 rounded-full px-3 py-2 text-sm font-medium text-slate-200">
          <SelectAllCheckbox
            id={selectAllId}
            selected={selectedCount}
            total={topicIds.length}
            onChange={(selectAll) => setTopicsSelected(topicIds, selectAll)}
          />
          <label htmlFor={selectAllId} className="cursor-pointer">
            Select all chapters &amp; topics
          </label>
        </div>
      )}

      <Accordion multiple value={picker.openChapters} onValueChange={(value) => picker.setOpenChapters(value as number[])}>
        {chapters.map((chapter) => {
          const chapterTopicIds = chapter.topics.map((topic) => topic.id)
          const chapterSelected = chapterTopicIds.filter((id) => selected.has(id)).length

          return (
            <AccordionItem
              key={chapter.id}
              value={chapter.id}
              title={chapter.name}
              subtitle={
                chapterSelected > 0
                  ? `${chapterSelected} of ${chapterTopicIds.length} selected`
                  : `${chapterTopicIds.length} ${chapterTopicIds.length === 1 ? 'topic' : 'topics'}`
              }
              control={
                chapterTopicIds.length > 0 && (
                  <SelectAllCheckbox
                    aria-label={`Select all topics in ${chapter.name}`}
                    selected={chapterSelected}
                    total={chapterTopicIds.length}
                    onChange={(selectAll) => setTopicsSelected(chapterTopicIds, selectAll)}
                  />
                )
              }
              leading={
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-50 text-xs font-semibold text-brand-700 tabular-nums @md:size-9 @md:rounded-lg @md:text-sm">
                  {chapter.number}
                </span>
              }
            >
              {/* Indented under the chapter when there's room; when narrow, each topic's checkbox
                  sits right under the chapter's, so the text keeps the width. */}
              {chapter.topics.length === 0 ? (
                <p className="text-sm text-gray-500 @md:pl-4">No topics in this chapter.</p>
              ) : (
                <ul className="space-y-0.5 @md:pl-4">
                  {chapter.topics.map((topic) => (
                    <li key={topic.id}>
                      <label className="-mx-1 flex cursor-pointer items-start gap-2 rounded-lg px-1 py-1.5 text-sm hover:bg-gray-50 has-checked:bg-brand-50/60 @md:mx-0 @md:gap-3 @md:px-2">
                        <Checkbox
                          className="mt-1"
                          checked={selected.has(topic.id)}
                          onChange={(event) => setTopicsSelected([topic.id], event.target.checked)}
                        />
                        <span className="glass-pill inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1 text-xs font-semibold text-gray-500 tabular-nums @md:min-w-8 @md:px-1.5">
                          {topic.number}
                        </span>
                        <span className="min-w-0 pt-0.5 break-words text-gray-800">{topic.name}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </AccordionItem>
          )
        })}
      </Accordion>
    </>
  )
}
