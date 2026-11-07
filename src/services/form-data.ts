type FormValue = string | number | boolean | Blob | null | undefined

/**
 * A multipart body for endpoints that take [FromForm] fields plus files. Empty values are left
 * out so the API keeps its defaults. Pass it as openapi-fetch's `bodySerializer`; the browser
 * then sets the multipart Content-Type and boundary itself.
 */
export function toFormData(values: Record<string, FormValue>): FormData {
  const form = new FormData()

  for (const [name, value] of Object.entries(values)) {
    if (value === null || value === undefined || value === '') {
      continue
    }

    form.append(name, value instanceof Blob ? value : String(value))
  }

  return form
}
