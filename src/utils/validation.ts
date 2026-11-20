import { z } from 'zod'
import { VALIDATION_MESSAGES } from '@/constants/validation'

/**
 * Optional text of at most `max` characters.
 */
export const optionalText = (max: number) => z.string().max(max, VALIDATION_MESSAGES.maxLength(max))

/**
 * Text that must not be blank (surrounding spaces are trimmed off), of at most `max` characters.
 */
export const requiredText = (message: string, max: number) => z.string().trim().min(1, message).max(max, VALIDATION_MESSAGES.maxLength(max))

export const requiredEmail = () => z.email(VALIDATION_MESSAGES.email)

/**
 * An email address, or nothing.
 */
export const optionalEmail = () => z.union([z.literal(''), requiredEmail()])

/**
 * A super admin must pick the record's institute; anyone else's comes from their account, so the
 * field stays empty.
 */
export const instituteIdField = (choosesInstitute: boolean) =>
  choosesInstitute ? z.string().min(1, VALIDATION_MESSAGES.selectInstitute) : z.string()
