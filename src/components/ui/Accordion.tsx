import { Accordion as Base } from '@base-ui/react/accordion'
import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

type AccordionProps = Pick<ComponentProps<typeof Base.Root>, 'multiple' | 'defaultValue' | 'value' | 'onValueChange'> & {
  children: ReactNode
  className?: string
}

/**
 * Expandable sections in one bordered list (Base UI Accordion: arrow keys move between headers,
 * Enter/Space toggles). Uncontrolled with `defaultValue`, or controlled with `value` and
 * `onValueChange` (e.g. for an "Expand all" button). Pass `multiple` to let several stay open.
 *
 * It tightens its own spacing when narrow (under 28rem, e.g. in a sidebar), so the text keeps
 * the room. Content inside can do the same with `@md:` classes for the roomy version.
 */
export function Accordion({ children, className, ...props }: AccordionProps) {
  return (
    // shrink-0: in a flex column (the page's <main>), overflow-hidden would otherwise let the list
    // shrink to the screen's height and clip its items instead of making the page scroll.
    <Base.Root
      className={clsx('@container shrink-0 divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white', className)}
      {...props}
    >
      {children}
    </Base.Root>
  )
}

interface AccordionItemProps {
  // Identifies the item in the accordion's value.
  value: string | number
  title: ReactNode
  // Shown under the title, e.g. a count.
  subtitle?: ReactNode
  // Shown before the title, e.g. a number badge.
  leading?: ReactNode
  // An interactive control at the start of the header, e.g. a checkbox. It sits beside the
  // toggle button, not inside it, so using it doesn't open or close the item.
  control?: ReactNode
  children: ReactNode
}

export function AccordionItem({ value, title, subtitle, leading, control, children }: AccordionItemProps) {
  return (
    <Base.Item value={value}>
      <Base.Header className="flex items-center transition-colors hover:bg-gray-50 has-[[data-panel-open]]:bg-gray-50/60">
        {control && <div className="flex shrink-0 items-center pl-3 @md:pl-5">{control}</div>}
        <Base.Trigger
          className={clsx(
            'group flex min-w-0 flex-1 items-center gap-2 py-3 pr-3 text-left focus-visible:bg-gray-50 focus-visible:outline-none',
            '@md:gap-3 @md:py-4 @md:pr-5',
            control ? 'pl-2 @md:pl-3' : 'pl-3 @md:pl-5',
          )}
        >
          {leading}
          <span className="min-w-0 flex-1">
            <span className="block font-medium break-words text-gray-900">{title}</span>
            {subtitle && <span className="block text-xs text-gray-500">{subtitle}</span>}
          </span>
          <ChevronDown
            aria-hidden
            className="size-5 shrink-0 text-gray-400 transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none"
          />
        </Base.Trigger>
      </Base.Header>
      <Base.Panel
        className={clsx(
          'h-(--accordion-panel-height) overflow-hidden transition-[height] duration-260 ease-snappy data-ending-style:duration-200 motion-reduce:transition-none',
          'data-ending-style:h-0 data-starting-style:h-0',
        )}
      >
        <div className="px-3 pt-1 pb-3 @md:px-5 @md:pb-4">{children}</div>
      </Base.Panel>
    </Base.Item>
  )
}
