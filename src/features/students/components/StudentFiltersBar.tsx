import { useMemo } from 'react'
import { Combobox } from '@/components/ui/Combobox'
import { Select } from '@/components/ui/Input'
import { FILTER_LABELS, NO_MATCH_MESSAGES, STATUS_LABELS } from '@/constants/labels'
import { toOptions, useClassOptions, useSectionOptions } from '@/features/lookups'
import type { StudentFilterKey } from '../types/student.types'

interface StudentFiltersBarProps {
  values: Record<StudentFilterKey, string>
  onChange: (changes: Partial<Record<StudentFilterKey, string | null>>) => void
}

export function StudentFiltersBar({ values, onChange }: StudentFiltersBarProps) {
  const classId = Number(values.classId) || undefined
  const classes = useClassOptions()
  const classSections = useSectionOptions(classId)
  const allSections = useSectionOptions()
  // Fall back to every section only once we know the class has none linked to it.
  const sections = !classId ? allSections.data : classSections.data?.length === 0 ? allSections.data : classSections.data

  const classOptions = useMemo(() => toOptions(classes.data), [classes.data])
  // The API filters students by section name, and several classes can share one.
  const sectionOptions = useMemo(
    () => (sections ? [...new Set(sections.map((section) => section.name))].map((name) => ({ value: name, label: name })) : undefined),
    [sections],
  )

  return (
    <>
      <div className="w-44">
        <Combobox
          aria-label="Filter by class"
          options={classOptions}
          value={values.classId}
          // A section belongs to a class, so a new class clears the section.
          onValueChange={(value) => onChange({ classId: value || null, section: null })}
          loading={classes.isPending}
          placeholder="All classes"
          emptyMessage={NO_MATCH_MESSAGES.classes}
        />
      </div>

      <div className="w-40">
        <Combobox
          aria-label="Filter by section"
          options={sectionOptions}
          value={values.section}
          onValueChange={(value) => onChange({ section: value || null })}
          loading={sectionOptions === undefined}
          placeholder={FILTER_LABELS.allSections}
          emptyMessage={NO_MATCH_MESSAGES.sections}
        />
      </div>

      <div className="w-36">
        <Select
          aria-label={FILTER_LABELS.byStatus}
          value={values.status}
          onChange={(event) => onChange({ status: event.target.value || null })}
        >
          <option value="">{FILTER_LABELS.allStatuses}</option>
          <option value="active">{STATUS_LABELS.active}</option>
          <option value="inactive">{STATUS_LABELS.inactive}</option>
        </Select>
      </div>
    </>
  )
}
