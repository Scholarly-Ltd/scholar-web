import { type ComponentProps, useMemo } from 'react'
import { Combobox } from '@/components/ui/Combobox'
import { NO_MATCH_MESSAGES, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import { useInstituteOptions } from '../hooks/useInstituteOptions'
import { toOptions } from '../utils/options'

type InstituteComboboxProps = Omit<ComponentProps<typeof Combobox>, 'options' | 'loading' | 'placeholder' | 'emptyMessage'>

/**
 * The institute picker a super admin chooses a record's institute with. It loads the institutes
 * itself; every picker shares the one cached list. Render it for super admins only.
 */
export function InstituteCombobox(props: InstituteComboboxProps) {
  const institutes = useInstituteOptions(true)
  const options = useMemo(() => toOptions(institutes.data), [institutes.data])

  return (
    <Combobox
      {...props}
      options={options}
      loading={institutes.isPending}
      placeholder={SEARCH_PLACEHOLDERS.institute}
      emptyMessage={NO_MATCH_MESSAGES.institutes}
    />
  )
}
