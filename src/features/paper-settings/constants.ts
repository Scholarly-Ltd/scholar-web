/**
 * Where the paper settings are edited: their own page, or the sidebar beside a paper's questions.
 */
export const PAPER_SETTINGS_VARIANTS = {
  page: 'page',
  sidebar: 'sidebar',
} as const

export type PaperSettingsVariant = (typeof PAPER_SETTINGS_VARIANTS)[keyof typeof PAPER_SETTINGS_VARIANTS]
