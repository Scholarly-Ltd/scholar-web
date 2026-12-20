interface FileRule {
  // For the picker's `accept`.
  accept: string
  types: readonly string[]
  maxBytes: number
  typeError: string
  sizeError: string
}

// The API's FormFileRules, checked here too so a wrong file fails before it's uploaded.
export const FILE_RULES = {
  attachment: {
    accept: 'application/pdf,image/png,image/jpeg,image/webp',
    types: ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'],
    maxBytes: 10 * 1024 * 1024,
    typeError: 'Attachment must be a PDF or an image (PNG, JPG, WEBP).',
    sizeError: 'Attachment is too large. Maximum size is 10 MB.',
  },
  pdf: {
    accept: 'application/pdf',
    types: ['application/pdf'],
    maxBytes: 10 * 1024 * 1024,
    typeError: 'Choose a PDF file.',
    sizeError: 'PDF is too large. Maximum size is 10 MB.',
  },
  photo: {
    accept: 'image/png,image/jpeg,image/webp',
    types: ['image/png', 'image/jpeg', 'image/webp'],
    maxBytes: 2 * 1024 * 1024,
    typeError: 'Photo must be a PNG, JPG or WEBP image.',
    sizeError: 'Photo is too large. Maximum size is 2 MB.',
  },
  image: {
    accept: 'image/png,image/jpeg,image/webp,image/svg+xml',
    types: ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'],
    maxBytes: 2 * 1024 * 1024,
    typeError: 'Must be a PNG, JPG, WEBP or SVG image.',
    sizeError: 'Image is too large. Maximum size is 2 MB.',
  },
} satisfies Record<string, FileRule>

/**
 * The rule's message for a file that breaks it, or null when the file (or no file) is fine.
 */
export function checkFile(file: File | null, rule: FileRule): string | null {
  if (!file) {
    return null
  }

  if (!rule.types.includes(file.type)) {
    return rule.typeError
  }

  return file.size > rule.maxBytes ? rule.sizeError : null
}
