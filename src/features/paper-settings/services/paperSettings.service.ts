import type { components } from '@/@types/api'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'

export type PaperSettings = components['schemas']['PaperSettingsDto']

type ApiValues = components['schemas']['PaperSettingsValues']

type EnumField = 'textFormatting' | 'headingFormatting' | 'paperFontColor' | 'watermark' | 'mcqsLayout' | 'numeralStyle'

/**
 * The values to save. The enum fields' choices come from the options endpoint as plain strings
 * ("SmallCaps"), so the form holds them as strings; the API reads them by name.
 */
export type PaperSettingsValues = Omit<ApiValues, EnumField> & Record<EnumField, string>

interface Choice {
  value: string
  label: string
}

/**
 * The dropdowns' choices. The API always fills every list, but its OpenAPI document marks them
 * optional and nullable, so the response is converted once, here.
 */
export interface PaperSettingsOptions {
  headerLayouts: { number: number; label: string }[]
  headerFonts: string[]
  englishFonts: string[]
  textFormattings: Choice[]
  fontColors: Choice[]
  watermarks: Choice[]
  mcqsLayouts: Choice[]
  numeralStyles: Choice[]
}

type ApiChoice = components['schemas']['EnumOption']

const toChoices = (choices: ApiChoice[] | null | undefined): Choice[] =>
  (choices ?? []).map((choice) => ({ value: choice.value ?? '', label: choice.label ?? '' }))

const toOptions = (options: components['schemas']['PaperSettingsOptions']): PaperSettingsOptions => ({
  headerLayouts: (options.headerLayouts ?? []).map((layout) => ({ number: layout.number ?? 0, label: layout.label ?? '' })),
  headerFonts: options.headerFonts ?? [],
  englishFonts: options.englishFonts ?? [],
  textFormattings: toChoices(options.textFormattings),
  fontColors: toChoices(options.fontColors),
  watermarks: toChoices(options.watermarks),
  mcqsLayouts: toChoices(options.mcqsLayouts),
  numeralStyles: toChoices(options.numeralStyles),
})

export const paperSettingsService = {
  // An institute's settings; without an id, the caller's own institute's.
  get: (instituteId?: number) => unwrap(api.GET('/api/v1/institutes/paper-settings', { params: { query: { instituteId } } })),

  // The choices for the header layout and font dropdowns.
  options: () => unwrap(api.GET('/api/v1/institutes/paper-settings/options')).then(toOptions),

  save: (instituteId: number, values: PaperSettingsValues) =>
    unwrap(
      api.PUT('/api/v1/institutes/{id}/paper-settings', {
        params: { path: { id: instituteId } },
        // Names the options endpoint offered; typed as plain strings (see PaperSettingsValues).
        body: values as unknown as ApiValues,
      }),
    ),
}
