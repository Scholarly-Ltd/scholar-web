import { Combobox as Base } from '@base-ui/react/combobox'
import { clsx } from 'clsx'
import { Check, ChevronDown, X } from 'lucide-react'
import { type Ref, useCallback, useMemo, useState } from 'react'
import { A11Y_LABELS, NO_MATCH_MESSAGES } from '@/constants/labels'
import { PROGRESS_MESSAGES } from '@/constants/messages'
import { fieldClasses, fieldGroupClasses, fieldStateClasses } from './field-styles'

export interface ComboboxOption {
  value: string
  label: string
}

interface SharedProps {
  options: readonly ComboboxOption[] | undefined
  placeholder?: string
  emptyMessage?: string
  loading?: boolean
  invalid?: boolean
  disabled?: boolean
  id?: string
  'aria-label'?: string
  onBlur?: () => void
  // The text input, so react-hook-form can focus it on a validation error.
  ref?: Ref<HTMLInputElement>
}

interface ComboboxProps extends SharedProps {
  /**
   * The selected option's value, or '' for none (like a native <select>).
   */
  value: string
  onValueChange: (value: string) => void
  /**
   * Shows a × that clears the choice. Turn it off for a field that must always have a value.
   */
  clearable?: boolean
}

interface MultiComboboxProps extends SharedProps {
  value: readonly string[]
  onValueChange: (value: string[]) => void
}

const NO_OPTIONS: readonly ComboboxOption[] = []

const iconButtonClasses = 'rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600'

/**
 * A select whose options can be filtered by typing (Base UI Combobox). Use it for long or
 * data-driven lists; keep the native Select for a handful of fixed options.
 */
export function Combobox({
  options = NO_OPTIONS,
  value,
  onValueChange,
  placeholder,
  emptyMessage,
  loading = false,
  invalid = false,
  disabled = false,
  id,
  'aria-label': ariaLabel,
  onBlur,
  ref,
  clearable = true,
}: ComboboxProps) {
  const items = useComboboxItems(options)
  const [container, findContainer] = useDialogContainer()

  return (
    <Base.Root
      items={items}
      value={value || null}
      onValueChange={(next) => {
        // Without the ×, nothing should clear it; ignoring null keeps the last choice whatever happens.
        if (next !== null || clearable) {
          onValueChange(next ?? '')
        }
      }}
      disabled={disabled}
      autoHighlight
    >
      <Base.InputGroup ref={findContainer} className="relative">
        <Base.Input
          ref={ref}
          id={id}
          aria-label={ariaLabel}
          placeholder={loading ? PROGRESS_MESSAGES.loading : placeholder}
          onBlur={onBlur}
          aria-invalid={invalid || undefined}
          className={clsx(fieldClasses, fieldStateClasses(invalid), clearable ? 'pr-16' : 'pr-9', 'any-pointer-coarse:text-base')}
        />
        <div className="absolute inset-y-0 right-1 flex items-center">
          {clearable && (
            <Base.Clear aria-label={A11Y_LABELS.clearSelection} className={iconButtonClasses}>
              <X aria-hidden className="size-4" />
            </Base.Clear>
          )}
          <Base.Trigger aria-label={A11Y_LABELS.showOptions} className={iconButtonClasses}>
            <ChevronDown aria-hidden className="size-4" />
          </Base.Trigger>
        </div>
      </Base.InputGroup>

      <ComboboxPopup container={container} loading={loading} emptyMessage={emptyMessage} />
    </Base.Root>
  )
}

/**
 * Pick several options; the chosen ones show as removable chips in the field.
 */
export function MultiCombobox({
  options = NO_OPTIONS,
  value,
  onValueChange,
  placeholder,
  emptyMessage,
  loading = false,
  invalid = false,
  disabled = false,
  id,
  'aria-label': ariaLabel,
  onBlur,
  ref,
}: MultiComboboxProps) {
  const items = useComboboxItems(options)
  const [container, findContainer] = useDialogContainer()
  const labels = useMemo(() => new Map(options.map((option) => [option.value, option.label])), [options])

  return (
    <Base.Root items={items} multiple value={[...value]} onValueChange={(next) => onValueChange(next)} disabled={disabled} autoHighlight>
      <Base.InputGroup
        ref={findContainer}
        className={clsx('flex min-h-[42px] w-full items-center gap-1 py-1 pr-1 pl-2', fieldGroupClasses(invalid, disabled))}
      >
        <Base.Value>
          {(selected: string[]) => (
            <Base.Chips
              className="flex flex-1 flex-wrap items-center gap-1"
              aria-label={selected.length > 0 ? A11Y_LABELS.selected : undefined}
            >
              {selected.map((selectedValue) => {
                const label = labels.get(selectedValue) ?? selectedValue

                return (
                  <Base.Chip
                    key={selectedValue}
                    aria-label={label}
                    className="flex items-center gap-0.5 rounded-md bg-brand-50 py-0.5 pr-0.5 pl-2 text-xs font-medium text-brand-700 outline-none focus-within:ring-2 focus-within:ring-brand-100 data-highlighted:bg-brand-100"
                  >
                    {label}
                    <Base.ChipRemove aria-label={`Remove ${label}`} className="rounded p-0.5 hover:bg-brand-100">
                      <X aria-hidden className="size-3" />
                    </Base.ChipRemove>
                  </Base.Chip>
                )
              })}
              <Base.Input
                ref={ref}
                id={id}
                aria-label={ariaLabel}
                placeholder={selected.length > 0 ? undefined : loading ? PROGRESS_MESSAGES.loading : placeholder}
                onBlur={onBlur}
                aria-invalid={invalid || undefined}
                className="min-w-16 flex-1 border-0 bg-transparent p-0 py-1 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed any-pointer-coarse:text-base"
              />
            </Base.Chips>
          )}
        </Base.Value>
        <Base.Trigger aria-label={A11Y_LABELS.showOptions} className={clsx(iconButtonClasses, 'self-start')}>
          <ChevronDown aria-hidden className="size-4" />
        </Base.Trigger>
      </Base.InputGroup>

      <ComboboxPopup container={container} loading={loading} emptyMessage={emptyMessage} />
    </Base.Root>
  )
}

function useComboboxItems(options: readonly ComboboxOption[]) {
  return useMemo(
    () => Base.createItems([...options], { getValue: (option) => option.value, getLabel: (option) => option.label }),
    [options],
  )
}

/**
 * A modal <dialog> makes everything outside it inert, so a popup opened inside one must render
 * inside it. Attach the returned ref to an element near the field.
 */
function useDialogContainer() {
  const [container, setContainer] = useState<HTMLElement | null>(null)
  const findContainer = useCallback((node: HTMLElement | null) => setContainer(node?.closest('dialog') ?? null), [])

  return [container, findContainer] as const
}

function ComboboxPopup({
  container,
  loading,
  emptyMessage = NO_MATCH_MESSAGES.any,
}: {
  container: HTMLElement | null
  loading: boolean
  emptyMessage?: string
}) {
  return (
    <Base.Portal container={container ?? undefined}>
      {/* Fixed, so a scrolling dialog body doesn't clip the list. */}
      <Base.Positioner sideOffset={4} align="start" positionMethod="fixed" className="z-50 outline-none">
        <Base.Popup
          className={clsx(
            'w-[max(var(--anchor-width),12rem)] max-w-[var(--available-width)] origin-[var(--transform-origin)]',
            'rounded-lg border border-gray-200 bg-white text-sm shadow-lg',
            'transition-[scale,opacity] duration-200 ease-snappy data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-ending-style:ease-exit',
            'data-starting-style:scale-95 data-starting-style:opacity-0',
          )}
        >
          <Base.Empty>
            <p className="px-3 py-2.5 text-gray-500">{loading ? PROGRESS_MESSAGES.loading : emptyMessage}</p>
          </Base.Empty>
          <Base.List className="max-h-[min(20rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none data-empty:p-0">
            {(option: ComboboxOption) => (
              <Base.Item
                key={option.value}
                value={option.value}
                className="flex cursor-default items-center gap-2 rounded-md px-2.5 py-2 text-gray-700 outline-none select-none data-highlighted:bg-gray-100 data-selected:font-medium data-selected:text-gray-900"
              >
                <span className="flex size-4 shrink-0 items-center justify-center">
                  <Base.ItemIndicator>
                    <Check aria-hidden className="size-4 text-brand-600" />
                  </Base.ItemIndicator>
                </span>
                <span className="truncate">{option.label}</span>
              </Base.Item>
            )}
          </Base.List>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  )
}
