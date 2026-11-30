"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"
import { CheckCircle, EnvelopeSimple, Key } from "@phosphor-icons/react"
import { activarPasswordSchema } from "@/features/auth/auth.schemas"
import type { GrupoMock, ProgramaCatalogoMock } from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

export interface ConfirmacionMatricula {
  codigoMatricula: string
  estudianteNombre: string
  correo: string
  programa: ProgramaCatalogoMock
  grupo: GrupoMock
  claveTemporal: string
}

interface MatriculaConfirmacionProps {
  confirmacion: ConfirmacionMatricula
  onReset: () => void
}

export function MatriculaConfirmacion({
  confirmacion,
  onReset,
}: MatriculaConfirmacionProps) {
  const [modalPasswordOpen, setModalPasswordOpen] = React.useState(false)
  const [nuevaPassword, setNuevaPassword] = React.useState("")
  const [confirmacionPassword, setConfirmacionPassword] = React.useState("")
  const [passwordError, setPasswordError] = React.useState<string | null>(null)
  const [passwordActivada, setPasswordActivada] = React.useState(false)

  function handleActivarPassword(e: React.FormEvent) {
    e.preventDefault()
    const parsed = activarPasswordSchema.safeParse({
      password: nuevaPassword,
      confirmacionPassword,
    })

    if (!parsed.success) {
      setPasswordError(
        parsed.error.issues[0]?.message ?? "Verifica los requisitos de la contraseña."
      )
      return
    }

    setPasswordError(null)
    setPasswordActivada(true)
    setModalPasswordOpen(false)
    toast.success("Contraseña definitiva activada")
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="border-primary/25">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CheckCircle className="size-6" weight="fill" />
            </div>
            <div>
              <CardTitle>Matrícula confirmada</CardTitle>
              <CardDescription>
                Comprobante {confirmacion.codigoMatricula} · Periodo 2026-2
              </CardDescription>
            </div>
          </div>
          <Badge variant="secondary">Activa</Badge>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Estudiante</p>
            <p className="font-medium">{confirmacion.estudianteNombre}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Programa</p>
            <p className="font-medium">{confirmacion.programa.nombre}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Grupo asignado</p>
            <p className="font-medium">
              {confirmacion.grupo.codigo} · {confirmacion.grupo.nombre}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Salón y horario</p>
            <p className="font-medium">
              {confirmacion.grupo.salon} · {confirmacion.grupo.horario}
            </p>
          </div>
        </CardContent>

        <Separator />

        <CardContent className="flex flex-col gap-3 pt-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <EnvelopeSimple className="text-primary" />
            <span>Credenciales enviadas a {confirmacion.correo}</span>
          </div>
          <div className="rounded-2xl border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">
              Bienvenido al Centro Cultural Lucy Tejada
            </p>
            <p className="mt-1">
              Tu usuario es{" "}
              <strong className="text-foreground">{confirmacion.correo}</strong> y tu
              contraseña temporal es{" "}
              <code className="rounded bg-background px-1.5 py-0.5 font-mono text-foreground">
                {confirmacion.claveTemporal}
              </code>
              . Por seguridad debes cambiarla en tu primer ingreso.
            </p>
          </div>

          {passwordActivada ? (
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
              <CheckCircle weight="fill" />
              <span>Contraseña definitiva activada. Ya puedes iniciar sesión.</span>
            </div>
          ) : null}
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          {!passwordActivada ? (
            <Button type="button" onPress={() => setModalPasswordOpen(true)}>
              <Key data-icon="inline-start" />
              Activar contraseña
            </Button>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium text-primary hover:underline"
            >
              Ir a iniciar sesión
            </Link>
          )}
          <Button type="button" variant="outline" onPress={onReset}>
            Realizar otra inscripción
          </Button>
        </CardFooter>
      </Card>

      <Dialog isOpen={modalPasswordOpen} onOpenChange={setModalPasswordOpen}>
        <DialogHeader>
          <DialogTitle>Activar contraseña definitiva</DialogTitle>
          <DialogDescription>
            Define una contraseña segura de al menos 8 caracteres, incluyendo
            mayúscula, minúscula, número y símbolo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleActivarPassword} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="nueva-password">Nueva contraseña</FieldLabel>
              <Input
                id="nueva-password"
                type="password"
                value={nuevaPassword}
                onChange={(e) => {
                  setNuevaPassword(e.target.value)
                  setPasswordError(null)
                }}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="confirmar-password">Confirmar contraseña</FieldLabel>
              <Input
                id="confirmar-password"
                type="password"
                value={confirmacionPassword}
                onChange={(e) => {
                  setConfirmacionPassword(e.target.value)
                  setPasswordError(null)
                }}
              />
            </Field>
          </FieldGroup>

          {passwordError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {passwordError}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onPress={() => setModalPasswordOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">Guardar contraseña</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
