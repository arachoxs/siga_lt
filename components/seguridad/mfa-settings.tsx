"use client"

import * as React from "react"
import { toast } from "sonner"
import { CheckCircle, Copy, ShieldCheck } from "@phosphor-icons/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const SECRET_KEY = "SIGALT2026SECURE"
const RECOVERY_CODES = [
  "LT-8429-A1",
  "LT-5190-B4",
  "LT-3302-C8",
  "LT-9741-D2",
] as const

const QR_CELLS = [
  [1, 1, 1, 0, 1, 1, 1],
  [1, 0, 1, 1, 1, 0, 1],
  [1, 1, 1, 0, 1, 1, 1],
  [0, 1, 0, 1, 0, 1, 0],
  [1, 1, 1, 1, 0, 1, 1],
  [1, 0, 1, 0, 1, 0, 1],
  [1, 1, 1, 0, 1, 1, 1],
] as const

export function MfaSettings() {
  const [enrolling, setEnrolling] = React.useState(false)
  const [mfaActivo, setMfaActivo] = React.useState(false)
  const [codigo, setCodigo] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  function handleActivar(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\d{6}$/.test(codigo.trim())) {
      setError("Ingresa un código numérico de 6 dígitos generado por tu aplicación.")
      return
    }
    setError(null)
    setMfaActivo(true)
    setEnrolling(false)
    setCodigo("")
    toast.success("Autenticación en dos pasos activada")
  }

  function handleCopiarClave() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(SECRET_KEY)
    }
    toast.success("Clave secreta copiada")
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Seguridad de Cuenta</h1>
        <p className="text-sm text-muted-foreground">
          Autenticación multifactor (MFA) mediante aplicación autenticadora.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <CardTitle>Verificación en dos pasos</CardTitle>
              <CardDescription>
                Protege el acceso administrativo y académico con código temporal.
              </CardDescription>
            </div>
          </div>
          <Badge variant={mfaActivo ? "secondary" : "outline"}>
            {mfaActivo ? "Activo" : "Desactivado"}
          </Badge>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          {!enrolling && !mfaActivo ? (
            <div>
              <Button type="button" onPress={() => setEnrolling(true)}>
                Configurar aplicación autenticadora
              </Button>
            </div>
          ) : null}

          {enrolling && !mfaActivo ? (
            <div className="flex flex-col gap-5 rounded-2xl border bg-muted/20 p-5">
              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <svg
                  viewBox="0 0 70 70"
                  className="size-28 shrink-0 rounded-xl border bg-white p-2"
                  aria-label="Código QR de configuración MFA"
                >
                  {QR_CELLS.flatMap((row, r) =>
                    row.map((cell, c) =>
                      cell === 1 ? (
                        <rect
                          key={`${r}-${c}`}
                          x={c * 10}
                          y={r * 10}
                          width={8}
                          height={8}
                          rx={1}
                          fill="#18181b"
                        />
                      ) : null
                    )
                  )}
                </svg>

                <div className="flex flex-col gap-2 text-xs text-muted-foreground">
                  <p className="font-medium text-foreground">
                    1. Escanea el código QR o ingresa la clave manualmente
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="rounded-xl border bg-background px-3 py-1.5 font-mono text-sm font-semibold text-foreground">
                      {SECRET_KEY}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onPress={handleCopiarClave}
                    >
                      <Copy data-icon="inline-start" />
                      Copiar clave
                    </Button>
                  </div>
                </div>
              </div>

              <form onSubmit={handleActivar} className="flex flex-col gap-3">
                <Field>
                  <FieldLabel htmlFor="mfa-codigo">
                    2. Código de verificación (6 dígitos)
                  </FieldLabel>
                  <Input
                    id="mfa-codigo"
                    inputMode="numeric"
                    maxLength={6}
                    value={codigo}
                    onChange={(e) => {
                      setCodigo(e.target.value)
                      setError(null)
                    }}
                    placeholder="Ej. 482910"
                  />
                </Field>

                {error ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {error}
                  </p>
                ) : null}

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onPress={() => setEnrolling(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit">Activar MFA</Button>
                </div>
              </form>
            </div>
          ) : null}

          {mfaActivo ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <CheckCircle weight="fill" />
                <span>Protección en dos pasos habilitada en tu cuenta.</span>
              </div>

              <div className="rounded-2xl border bg-muted/30 p-4">
                <p className="mb-2 text-xs font-semibold">
                  Códigos de respaldo de un solo uso
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {RECOVERY_CODES.map((code) => (
                    <code
                      key={code}
                      className="rounded-xl border bg-background px-2.5 py-1.5 text-center font-mono text-xs"
                    >
                      {code}
                    </code>
                  ))}
                </div>
              </div>

              <div>
                <Button
                  type="button"
                  variant="outline"
                  onPress={() => {
                    setMfaActivo(false)
                    toast.success("MFA desactivado")
                  }}
                >
                  Desactivar MFA
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
