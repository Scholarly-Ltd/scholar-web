/**
 * Every variant, size and tone the UI components take, by name: pass these, never a bare string
 * (`variant={BUTTON_VARIANTS.secondary}`). Each component's prop type is derived from its object
 * here, so the names and the components can't drift apart.
 */

type ValueOf<T> = T[keyof T]

export const BUTTON_VARIANTS = {
  primary: 'primary',
  secondary: 'secondary',
  glass: 'glass',
  danger: 'danger',
  ghost: 'ghost',
} as const

export type ButtonVariant = ValueOf<typeof BUTTON_VARIANTS>

export const BUTTON_SIZES = {
  md: 'md',
  sm: 'sm',
  // A square button for a lone icon; give it an aria-label.
  icon: 'icon',
  // Larger square control, used where pagination targets need a wider touch area.
  iconLg: 'iconLg',
} as const

export type ButtonSize = ValueOf<typeof BUTTON_SIZES>

export const DIALOG_SIZES = {
  // Confirmations.
  md: 'md',
  // Forms.
  lg: 'lg',
  // A workspace that needs room (90% of the window).
  xl: 'xl',
} as const

export type DialogSize = ValueOf<typeof DIALOG_SIZES>

export const BADGE_TONES = {
  green: 'green',
  gray: 'gray',
  amber: 'amber',
  red: 'red',
} as const

export type BadgeTone = ValueOf<typeof BADGE_TONES>

export const ALERT_TONES = {
  error: 'error',
  success: 'success',
} as const

export type AlertTone = ValueOf<typeof ALERT_TONES>

/**
 * How an action reads: a menu item, a row action or a confirm button. `danger` for destructive
 * actions (delete, deactivate).
 */
export const TONES = {
  default: 'default',
  primary: 'primary',
  danger: 'danger',
} as const

// A menu item is plain or destructive.
export type MenuItemTone = typeof TONES.default | typeof TONES.danger

// A confirm button is the primary action or a destructive one.
export type ConfirmTone = typeof TONES.primary | typeof TONES.danger

export const MENU_ALIGNS = {
  start: 'start',
  end: 'end',
} as const

export type MenuAlign = ValueOf<typeof MENU_ALIGNS>

// A data-table column's alignment; numbers and amounts go right.
export const COLUMN_ALIGNS = {
  left: 'left',
  center: 'center',
  right: 'right',
} as const

export type ColumnAlign = ValueOf<typeof COLUMN_ALIGNS>

export const FORM_SECTION_APPEARANCES = {
  // A bordered card, for a page.
  card: 'card',
  // The shared translucent glass surface.
  glass: 'glass',
  // A heading and a divider without the card's padding, for a narrow space such as a sidebar.
  plain: 'plain',
} as const

export type FormSectionAppearance = ValueOf<typeof FORM_SECTION_APPEARANCES>

export const SIDEBAR_SCROLLS = {
  // The content scrolls as a whole.
  pane: 'pane',
  // The content is a flex column of the pane's height and scrolls a part itself.
  content: 'content',
} as const

export type SidebarScroll = ValueOf<typeof SIDEBAR_SCROLLS>

export const TOAST_TYPES = {
  success: 'success',
  error: 'error',
  info: 'info',
} as const

export type ToastType = ValueOf<typeof TOAST_TYPES>
