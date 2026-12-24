import { clsx } from 'clsx'
import { type CSSProperties, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Combobox } from '@/components/ui/Combobox'
import type { components } from '@/@types/api'
import { paths } from '@/routes/paths'

type Coverage = components['schemas']['PastPaperCoverage']

interface Cell {
  board: string
  grade: string
  subject: string
  year: number
  papers: number
}

// Shades for 1, 2 and 3+ papers in a year; a year usually has two papers (Group 1 and Group 2).
const SHADES = [
  { label: '1', background: 'color-mix(in oklab, var(--color-chart-1) 30%, white)', text: 'text-gray-900' },
  { label: '2', background: 'color-mix(in oklab, var(--color-chart-1) 65%, white)', text: 'text-white' },
  { label: '3+', background: 'var(--color-chart-1)', text: 'text-white' },
]

const shadeFor = (papers: number) => SHADES[Math.min(papers, SHADES.length) - 1] ?? SHADES[0]!

const unique = (values: string[]) => [...new Set(values)]

// Boards and grades are told apart by name here, so the name is the value too.
const toNameOptions = (names: string[]) => names.map((name) => ({ value: name, label: name }))

interface PastPaperCoverageHeatmapProps {
  coverage: Coverage[]
  className?: string
  style?: CSSProperties
}

/**
 * Which years each subject has past papers for, for one board and grade: rows are subjects, columns
 * every year in range, so missing years stand out. A cell opens that subject's past papers.
 */
export function PastPaperCoverageHeatmap({ coverage, className, style }: PastPaperCoverageHeatmapProps) {
  // The API orders cells by board, then grade, then subject, so first-seen order is the order to show.
  const cells = useMemo<Cell[]>(
    () =>
      coverage.map((c) => ({
        board: c.board ?? '',
        grade: c.grade ?? '',
        subject: c.subject ?? '',
        year: c.year ?? 0,
        papers: c.papers ?? 0,
      })),
    [coverage],
  )
  const boards = useMemo(() => unique(cells.map((c) => c.board)), [cells])

  const [selectedBoard, setSelectedBoard] = useState('')
  const [selectedGrade, setSelectedGrade] = useState('')
  // Fall back to the first option when nothing is picked yet, or the pick has no papers any more.
  const board = boards.includes(selectedBoard) ? selectedBoard : (boards[0] ?? '')
  const grades = useMemo(() => unique(cells.filter((c) => c.board === board).map((c) => c.grade)), [cells, board])
  const grade = grades.includes(selectedGrade) ? selectedGrade : (grades[0] ?? '')

  const boardOptions = useMemo(() => toNameOptions(boards), [boards])
  const gradeOptions = useMemo(() => toNameOptions(grades), [grades])

  const shown = cells.filter((c) => c.board === board && c.grade === grade)
  const subjects = unique(shown.map((c) => c.subject)).sort((a, b) => a.localeCompare(b))
  const shownYears = shown.map((c) => c.year)
  const firstYear = Math.min(...shownYears)
  const lastYear = Math.max(...shownYears)
  // Every year in range, newest first, so a missing year shows as an empty column.
  const years = shown.length === 0 ? [] : Array.from({ length: lastYear - firstYear + 1 }, (_, i) => lastYear - i)
  const papersAt = new Map(shown.map((c) => [`${c.subject}|${c.year}`, c.papers]))
  const filled = shown.length
  const slots = subjects.length * years.length

  return (
    <section className={clsx('rounded-xl border border-gray-200 bg-white p-5 sm:p-6', className)} style={style}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Past paper coverage</h2>
          <p className="mt-1 text-xs text-gray-500">Papers per subject and year</p>
        </div>
        {boards.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <div className="w-60">
              <Combobox aria-label="Board" options={boardOptions} value={board} onValueChange={setSelectedBoard} clearable={false} />
            </div>
            <div className="w-32">
              <Combobox aria-label="Class" options={gradeOptions} value={grade} onValueChange={setSelectedGrade} clearable={false} />
            </div>
          </div>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="py-20 text-center text-sm text-gray-500">No past papers yet.</p>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-separate border-spacing-1.5 text-xs">
              <caption className="sr-only">
                Past papers for {board}, {grade}, by subject and year
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="sr-only">
                    Subject
                  </th>
                  {years.map((year) => (
                    <th key={year} scope="col" className="px-1 pb-1 text-center font-medium text-gray-500 tabular-nums">
                      {year}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject}>
                    <th scope="row" className="max-w-40 truncate pr-3 text-left font-medium text-gray-600" title={subject}>
                      {subject}
                    </th>
                    {years.map((year) => {
                      const papers = papersAt.get(`${subject}|${year}`) ?? 0
                      const label = `${subject} ${year}: ${papers === 0 ? 'no papers' : `${papers} ${papers === 1 ? 'paper' : 'papers'}`}`

                      if (papers === 0) {
                        return (
                          <td key={year} className="p-0">
                            <span
                              title={label}
                              aria-label={label}
                              className="flex h-9 min-w-11 items-center justify-center rounded-md border border-dashed border-gray-200 bg-gray-50 text-gray-300"
                            >
                              –
                            </span>
                          </td>
                        )
                      }

                      const shade = shadeFor(papers)

                      return (
                        <td key={year} className="p-0">
                          <Link
                            to={paths.pastPaperList(board, grade, subject)}
                            title={label}
                            aria-label={label}
                            className={clsx(
                              'flex h-9 min-w-11 items-center justify-center rounded-md font-semibold tabular-nums transition hover:ring-2 hover:ring-gray-900/15 focus-visible:ring-2 focus-visible:ring-gray-900/30 focus-visible:outline-none',
                              shade.text,
                            )}
                            style={{ background: shade.background }}
                          >
                            {papers}
                          </Link>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-gray-500">
            <span className="tabular-nums">
              {filled} of {slots} subject-years have papers
            </span>
            <span className="flex items-center gap-3" aria-hidden>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm border border-dashed border-gray-300 bg-gray-50" />
                None
              </span>
              {SHADES.map((shade) => (
                <span key={shade.label} className="flex items-center gap-1.5">
                  <span className="size-3 rounded-sm" style={{ background: shade.background }} />
                  {shade.label}
                </span>
              ))}
            </span>
          </div>
        </>
      )}
    </section>
  )
}
