/**
 * Validation messages every form shares, so the same rule reads the same everywhere. A field's own
 * "… is required." stays with its form, since it names the field.
 */
export const VALIDATION_MESSAGES = {
  maxLength: (max: number) => `Use ${max} characters or fewer.`,
  email: 'Enter a valid email address.',
  selectInstitute: 'Select an institute.',
} as const
