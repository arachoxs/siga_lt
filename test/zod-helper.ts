import { expect } from 'vitest'
import type { z } from 'zod'

export function expectFieldError(schema: z.ZodTypeAny, input: unknown, field: string) {
  const result = schema.safeParse(input)
  expect(result.success).toBe(false)
  if (!result.success) {
    const hasFieldIssue = result.error.issues.some((issue) => issue.path.includes(field))
    expect(hasFieldIssue, `Se esperaba error en el campo "${field}"`).toBe(true)
  }
}
