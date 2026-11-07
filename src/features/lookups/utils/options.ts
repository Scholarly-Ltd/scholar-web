import type { ComboboxOption } from '@/components/ui/Combobox'

/**
 * Lookup items as Combobox options, keyed by id. Memoize the result: the Combobox rebuilds
 * its item collection whenever the options array changes.
 */
export function toOptions(items: readonly { id: number; name: string }[] | undefined): ComboboxOption[] | undefined {
  return items?.map((item) => ({ value: String(item.id), label: item.name }))
}
