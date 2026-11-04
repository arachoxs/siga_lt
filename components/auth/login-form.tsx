'use client'

import { useState } from 'react'
import { loginSchema } from '@/features/auth/auth.schemas'
import { loginAction } from '@/features/auth/auth.actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function LoginForm() {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setServerError(null)

    const formData = new FormData(event.currentTarget)
    const rawData = Object.fromEntries(formData.entries())

    // 1. Validación previa en el cliente
    const result = loginSchema.safeParse(rawData)
    if (!result.success) {
      setFieldErrors(result.error.flatten().fieldErrors)
      return
    }

    setFieldErrors({})
    setIsPending(true)

    try {
      const response = await loginAction(formData)
      if (!response.success) {
        setServerError(response.error)
        if (response.fieldErrors) {
          setFieldErrors(response.fieldErrors)
        }
      }
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Iniciar Sesión
        </CardTitle>
        <CardDescription>
          Sistema Integral de Gestión Académica <br />
          Centro Cultural Lucy Tejada
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          {serverError && (
            <div
              role="alert"
              className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive font-medium border border-destructive/20"
            >
              {serverError}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Correo electrónico</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="nombre@ejemplo.com"
              autoComplete="email"
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            />
            {fieldErrors.email && (
              <p id="email-error" className="text-destructive text-xs font-medium">
                {fieldErrors.email[0]}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? 'password-error' : undefined}
            />
            {fieldErrors.password && (
              <p id="password-error" className="text-destructive text-xs font-medium">
                {fieldErrors.password[0]}
              </p>
            )}
          </div>
        </CardContent>

        <CardFooter className="pt-2">
          <Button type="submit" className="w-full" isDisabled={isPending}>
            {isPending ? 'Ingresando...' : 'Iniciar sesión'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
