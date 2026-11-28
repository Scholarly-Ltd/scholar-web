import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Combobox, type ComboboxOption } from '@/components/ui/Combobox'
import { FormField } from '@/components/ui/FormField'
import { FormSection } from '@/components/ui/FormSection'
import { Input, Textarea } from '@/components/ui/Input'
import { StickyActionBar } from '@/components/ui/StickyActionBar'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, FORM_SECTION_APPEARANCES } from '@/components/ui/variants'
import { ACTION_LABELS, NO_MATCH_MESSAGES } from '@/constants/labels'
import { applyFieldErrors } from '@/services/api-error'
import { optionalText } from '@/utils/validation'
import { PAPER_SETTINGS_VARIANTS, type PaperSettingsVariant } from '../constants'
import { useSavePaperSettings } from '../hooks/usePaperSettings'
import type { PaperSettings, PaperSettingsOptions, PaperSettingsValues } from '../services/paperSettings.service'

// The API's limits (PaperSettingsCatalog), checked here too so a typo fails before saving.
const number = (min: number, max: number, wholeNumber = true) => {
  const range = `Use ${min} to ${max}.`
  const base = z.number({ error: 'Enter a number.' }).min(min, range).max(max, range)

  return wholeNumber ? base.int('Use a whole number.') : base
}

const fontSize = number(6, 96)
const dimension = number(10, 1000)

const settingsSchema = z.object({
  headerLayout: z.string(),
  headerFontStyle: z.string(),
  englishTextFontStyle: z.string(),
  headerFontSize: fontSize,
  headingFontSize: fontSize,
  textFontSize: fontSize,
  textFormatting: z.string(),
  headingFormatting: z.string(),
  lineHeight: number(1, 3, false),
  paperFontColor: z.string(),

  instituteAddress: optionalText(500),
  watermark: z.string(),
  picWatermarkOpacity: number(0.1, 1, false),
  picWatermarkHeight: dimension,
  picWatermarkWidth: dimension,
  logoHeight: dimension,
  logoWidth: dimension,

  mcqsLayout: z.string(),
  numeralStyle: z.string(),
  importantNote: optionalText(1000),
  footerText: optionalText(500),

  showConceptualQuestionMark: z.boolean(),
  hidePhoneNumber: z.boolean(),
  questionHeadingBottomBorder: z.boolean(),
  showChapterName: z.boolean(),
  showGrammaticalTerms: z.boolean(),
})

type SettingsForm = z.infer<typeof settingsSchema>

type NumberField = { [K in keyof SettingsForm]: SettingsForm[K] extends number ? K : never }[keyof SettingsForm]

type ChoiceField =
  | 'headerLayout'
  | 'headerFontStyle'
  | 'englishTextFontStyle'
  | 'textFormatting'
  | 'headingFormatting'
  | 'paperFontColor'
  | 'watermark'
  | 'mcqsLayout'
  | 'numeralStyle'

type OptionField = { [K in keyof SettingsForm]: SettingsForm[K] extends boolean ? K : never }[keyof SettingsForm]

const FIELD_NAMES = Object.keys(settingsSchema.shape) as (keyof SettingsForm)[]

const OPTIONS: Array<{ name: OptionField; label: string; hint: string }> = [
  { name: 'showConceptualQuestionMark', label: 'Mark conceptual questions', hint: 'Flags conceptual questions on the paper.' },
  { name: 'hidePhoneNumber', label: 'Hide phone number', hint: "Leaves the institute's phone number off the header." },
  { name: 'questionHeadingBottomBorder', label: 'Underline question headings', hint: 'Draws a line under each section heading.' },
  { name: 'showChapterName', label: 'Show chapter names', hint: 'Prints the chapter beside each question.' },
  { name: 'showGrammaticalTerms', label: 'Show grammatical terms', hint: 'For language papers.' },
]

/**
 * The saved settings as form values; with none (no institute yet), or for any value missing, the
 * API's defaults. Enums arrive as names ("SmallCaps") although the generated types call them numbers.
 */
function toFormValues(s: Partial<PaperSettings['settings']> = {}): SettingsForm {
  return {
    headerLayout: String(s.headerLayout ?? 1),
    headerFontStyle: s.headerFontStyle ?? 'Default',
    englishTextFontStyle: s.englishTextFontStyle ?? 'Default',
    headerFontSize: s.headerFontSize ?? 40,
    headingFontSize: s.headingFontSize ?? 16,
    textFontSize: s.textFontSize ?? 12,
    textFormatting: String(s.textFormatting ?? 'Normal'),
    headingFormatting: String(s.headingFormatting ?? 'Bold'),
    lineHeight: s.lineHeight ?? 2.5,
    paperFontColor: String(s.paperFontColor ?? 'Black'),
    instituteAddress: s.instituteAddress ?? '',
    watermark: String(s.watermark ?? 'None'),
    picWatermarkOpacity: s.picWatermarkOpacity ?? 0.4,
    picWatermarkHeight: s.picWatermarkHeight ?? 60,
    picWatermarkWidth: s.picWatermarkWidth ?? 70,
    logoHeight: s.logoHeight ?? 90,
    logoWidth: s.logoWidth ?? 90,
    mcqsLayout: String(s.mcqsLayout ?? 'Default'),
    numeralStyle: String(s.numeralStyle ?? 'Roman'),
    importantNote: s.importantNote ?? '',
    footerText: s.footerText ?? '',
    showConceptualQuestionMark: s.showConceptualQuestionMark ?? false,
    hidePhoneNumber: s.hidePhoneNumber ?? false,
    questionHeadingBottomBorder: s.questionHeadingBottomBorder ?? false,
    showChapterName: s.showChapterName ?? false,
    showGrammaticalTerms: s.showGrammaticalTerms ?? false,
  }
}

function toApiValues(values: SettingsForm): PaperSettingsValues {
  return {
    ...values,
    headerLayout: Number(values.headerLayout),
    instituteAddress: values.instituteAddress.trim() || null,
    importantNote: values.importantNote.trim() || null,
    footerText: values.footerText.trim() || null,
  }
}

/**
 * `page` is the full editor that saves. `sidebar` adjusts this paper only, beside the questions:
 * no logo, no on/off options and no Save or Discard.
 */

interface PaperSettingsFormProps {
  // The institute's saved settings; until there are some, the form shows the API's defaults.
  settings: PaperSettings | undefined
  // Every dropdown's choices, from one request.
  options: PaperSettingsOptions
  // Shown but not editable, e.g. before an institute is chosen or while its settings load.
  disabled?: boolean
  variant?: PaperSettingsVariant
}

/**
 * Every paper setting of one institute. Key it by institute, so choosing another starts afresh
 * with that institute's values.
 */
export function PaperSettingsForm({ settings, options, disabled = false, variant = PAPER_SETTINGS_VARIANTS.page }: PaperSettingsFormProps) {
  const isPage = variant === PAPER_SETTINGS_VARIANTS.page
  // In a sidebar, sections drop their card padding so the fields get the full width.
  const sectionAppearance = isPage ? FORM_SECTION_APPEARANCES.card : FORM_SECTION_APPEARANCES.plain

  const saveSettings = useSavePaperSettings()

  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SettingsForm>({ resolver: zodResolver(settingsSchema), defaultValues: toFormValues(settings?.settings) })

  // Built once per options: the dropdowns rebuild their lists whenever these arrays change.
  const choices = useMemo(() => {
    const named = (names: readonly string[]) => names.map((name) => ({ value: name, label: name }))

    return {
      headerLayouts: options.headerLayouts.map((layout) => ({ value: String(layout.number), label: layout.label })),
      headerFonts: named(options.headerFonts),
      englishFonts: named(options.englishFonts),
    }
  }, [options])

  // The picture watermark's size and opacity matter only when it's the chosen watermark.
  const hasPictureWatermark = useWatch({ control, name: 'watermark' }) === 'Picture'

  const onSubmit = handleSubmit(async (values) => {
    if (settings?.instituteId === undefined) {
      return
    }

    try {
      await saveSettings.mutateAsync({ instituteId: settings.instituteId, values: toApiValues(values) })
      // The saved values become the new baseline, so the form reads as unchanged.
      reset(values)
    } catch (error) {
      if (!applyFieldErrors(error, setError, FIELD_NAMES)) {
        toast.error(error)
      }
    }
  })

  // Unique per form, so the page and a sidebar could both show one.
  const idPrefix = useId()
  const id = (name: string) => `${idPrefix}-${name}`

  const numberField = (name: NumberField, label: string, step = 1) => (
    <FormField label={label} htmlFor={id(name)} error={errors[name]?.message}>
      <Input
        id={id(name)}
        type="number"
        step={step}
        inputMode="decimal"
        invalid={!!errors[name]}
        {...register(name, { valueAsNumber: true })}
      />
    </FormField>
  )

  // A searchable dropdown; every setting has a value, so there's no ×.
  const choiceField = (name: ChoiceField, label: string, choices: readonly ComboboxOption[] | undefined) => (
    <FormField label={label} htmlFor={id(name)} error={errors[name]?.message}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Combobox
            id={id(name)}
            ref={field.ref}
            options={choices}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            clearable={false}
            disabled={disabled}
            invalid={!!errors[name]}
            placeholder={ACTION_LABELS.search}
            emptyMessage={NO_MATCH_MESSAGES.any}
          />
        )}
      />
    </FormField>
  )

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {/* A disabled fieldset disables every field in it at once. */}
      <fieldset disabled={disabled} className="space-y-6 transition-opacity disabled:opacity-60">
        <FormSection title="Layout & Typography" appearance={sectionAppearance}>
          {choiceField('headerLayout', 'Header layout', choices.headerLayouts)}
          {choiceField('headerFontStyle', 'Header font', choices.headerFonts)}
          {choiceField('englishTextFontStyle', 'English text font', choices.englishFonts)}
          {numberField('headerFontSize', 'Header font size')}
          {numberField('headingFontSize', 'Heading font size')}
          {numberField('textFontSize', 'Text font size')}
          {choiceField('textFormatting', 'Text formatting', options.textFormattings)}
          {choiceField('headingFormatting', 'Heading formatting', options.textFormattings)}
          {numberField('lineHeight', 'Line height', 0.1)}
          {choiceField('paperFontColor', 'Font colour', options.fontColors)}
        </FormSection>

        <FormSection title="Watermark & Branding" appearance={sectionAppearance}>
          <div className="col-span-full">
            <FormField
              label="Institute address"
              htmlFor={id('instituteAddress')}
              error={errors.instituteAddress?.message}
              hint="Printed under the institute's name."
            >
              <Input id={id('instituteAddress')} invalid={!!errors.instituteAddress} {...register('instituteAddress')} />
            </FormField>
          </div>
          {choiceField('watermark', 'Watermark', options.watermarks)}
          {hasPictureWatermark && (
            <>
              {numberField('picWatermarkOpacity', 'Watermark opacity', 0.1)}
              {numberField('picWatermarkHeight', 'Watermark height')}
              {numberField('picWatermarkWidth', 'Watermark width')}
            </>
          )}
          {numberField('logoHeight', 'Logo height')}
          {numberField('logoWidth', 'Logo width')}
          {isPage && (
            <div className="col-span-full flex items-center gap-3 rounded-lg bg-gray-50 p-3">
              {settings?.logoUrl ? (
                <>
                  <img
                    src={settings.logoUrl}
                    alt="Institute logo"
                    className="size-14 rounded-lg border border-gray-200 bg-white object-contain p-1"
                  />
                  <p className="text-sm text-gray-600">The current logo. Change it from the institute's profile.</p>
                </>
              ) : (
                <p className="text-sm text-gray-500">No logo uploaded. Add one from the institute's profile.</p>
              )}
            </div>
          )}
        </FormSection>

        <FormSection title="Content Options" appearance={sectionAppearance}>
          {choiceField('mcqsLayout', 'MCQs layout', options.mcqsLayouts)}
          {choiceField('numeralStyle', 'Numbering', options.numeralStyles)}
          <div className="col-span-full">
            <FormField
              label="Important note"
              htmlFor={id('importantNote')}
              error={errors.importantNote?.message}
              hint="Printed above the questions."
            >
              <Textarea id={id('importantNote')} invalid={!!errors.importantNote} {...register('importantNote')} />
            </FormField>
          </div>
          <div className="col-span-full">
            <FormField label="Footer text" htmlFor={id('footerText')} error={errors.footerText?.message}>
              <Textarea id={id('footerText')} rows={2} invalid={!!errors.footerText} {...register('footerText')} />
            </FormField>
          </div>
        </FormSection>

        {isPage && (
          <FormSection title="Options" appearance={sectionAppearance}>
            {OPTIONS.map(({ name, label, hint }) => (
              <label
                key={name}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50 has-checked:border-brand-500/40 has-checked:bg-brand-50/60"
              >
                <Checkbox className="mt-0.5" {...register(name)} />
                <span>
                  <span className="block text-sm font-medium text-gray-900">{label}</span>
                  <span className="block text-xs text-gray-500">{hint}</span>
                </span>
              </label>
            ))}
          </FormSection>
        )}
      </fieldset>

      {isPage && (
        <StickyActionBar className="flex-wrap">
          {saveSettings.isSuccess && !isDirty && <p className="mr-auto text-sm text-green-700">Settings saved.</p>}
          <Button variant={BUTTON_VARIANTS.secondary} onClick={() => reset()} disabled={disabled || !isDirty || isSubmitting}>
            Discard changes
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={disabled || !isDirty}>
            Save settings
          </Button>
        </StickyActionBar>
      )}
    </form>
  )
}
