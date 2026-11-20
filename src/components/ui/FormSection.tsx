import { clsx } from 'clsx'
import { type ReactNode, useId } from 'react'
import { FORM_SECTION_APPEARANCES, type FormSectionAppearance } from './variants'

interface FormSectionProps {
  title: string
  children: ReactNode
  /**
   * `card` (default) is a bordered card, for a page. `plain` is a heading and a divider without
   * the card's padding, for a narrow space such as a sidebar, where fields get the full width.
   */
  appearance?: FormSectionAppearance
}

/**
 * Groups a long form's fields under a title, in a grid of 1, 2 or 3 columns. The columns follow
 * the section's own width, not the screen's, so the same form fits a page or a sidebar.
 * A field spans the row with `col-span-full`.
 */
export function FormSection({ title, children, appearance = FORM_SECTION_APPEARANCES.card }: FormSectionProps) {
  const headingId = useId()
  const isCard = appearance !== FORM_SECTION_APPEARANCES.plain

  return (
    <section
      aria-labelledby={headingId}
      className={clsx(
        '@container',
        appearance === FORM_SECTION_APPEARANCES.glass
          ? 'glass-panel rounded-2xl p-5'
          : isCard
            ? 'rounded-xl border border-gray-200 bg-white p-5'
            : 'border-t border-gray-200 pt-5 first:border-t-0 first:pt-0',
      )}
    >
      <h2 id={headingId} className={clsx('font-semibold text-gray-900', isCard ? 'mb-4 text-base' : 'mb-3 text-sm')}>
        {title}
      </h2>
      <div className="grid gap-4 @lg:grid-cols-2 @2xl:grid-cols-3">{children}</div>
    </section>
  )
}
