import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ERROR_MESSAGES } from '@/constants/messages'

/**
 * The API's error body (RFC 9457 ProblemDetails, plus field errors on 400s).
 */
interface ProblemDetails {
  title?: string | null
  detail?: string | null
  status?: number | null
  errors?: Record<string, string[]>
}

/**
 * Thrown for any non-2xx response, carrying the API's ProblemDetails.
 */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, problem: ProblemDetails | undefined) {
    super(problem?.detail || problem?.title || `Request failed (${status}).`)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = problem?.errors ?? {}
  }
}

interface ApiResult<T> {
  data?: T
  error?: unknown
  response: Response
}

/**
 * Resolves an openapi-fetch call to its data, or throws an ApiError, so TanStack Query
 * sees failures as errors.
 */
export async function unwrap<T>(call: Promise<ApiResult<T>>): Promise<T> {
  const { data, error, response } = await call

  if (!response.ok) {
    throw new ApiError(response.status, error as ProblemDetails | undefined)
  }

  return data as T
}

/**
 * A user-facing message for any thrown value.
 */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }

  return ERROR_MESSAGES.generic
}

/**
 * Copies the API's field errors onto a react-hook-form form. Returns true when at least one
 * field error matched a form field; otherwise the caller should show a general message.
 */
export function applyFieldErrors<TForm extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TForm>,
  fields: readonly Path<TForm>[],
): boolean {
  if (!(error instanceof ApiError)) {
    return false
  }

  let matched = false

  for (const [key, messages] of Object.entries(error.fieldErrors)) {
    const field = fields.find((name) => name.toLowerCase() === key.toLowerCase())

    if (field && messages.length > 0) {
      setError(field, { type: 'server', message: messages[0] })
      matched = true
    }
  }

  return matched
}
