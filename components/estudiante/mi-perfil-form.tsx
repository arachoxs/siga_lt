"use client"

import * as React from "react"
import { toast } from "sonner"
import { CheckCircle } from "@phosphor-icons/react"
import { ESTUDIANTES_MATRICULADOS_MOCK } from "@/lib/mocks/siga-mock-data"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function MiPerfilForm() {
  const inicial = ESTUDIANTES_MATRICULADOS_MOCK[0]
  const [correo, setCorreo] = React.useState(inicial.correo)
  const [telefono, setTelefono] = React.useState(inicial.telefono)
  const [barrio, setBarrio] = React.useState(inicial.barrio)
  const [direccion, setDireccion] = React.useState(inicial.direccion)
  const [error, setError] = React.useState<string | null>(null)
  const [actualizado, setActualizado] = React.useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!correo.trim() || !telefono.trim() || !barrio.trim() || !direccion.trim()) {
      setError("Todos los campos de contacto y residencia son obligatorios.")
      return
    }
    setError(null)
    setActualizado(true)
    toast.success("Datos actualizados correctamente")
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Mi Perfil</h1>
        <p className="text-sm text-muted-foreground">
          Consulta tu documento registrado y mantén al día tu contacto.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Información personal</CardTitle>
            <CardDescription>
              El documento de identidad no puede modificarse directamente por seguridad.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="perfil-tipo-doc">
                  Tipo de documento
                </FieldLabel>
                <Input
                  id="perfil-tipo-doc"
                  value={inicial.tipoDocumento}
                  disabled
                  readOnly
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="perfil-num-doc">
                  Número de documento
                </FieldLabel>
                <Input
                  id="perfil-num-doc"
                  value={inicial.numeroDocumento}
                  disabled
                  readOnly
                />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="perfil-nombre">Nombre completo</FieldLabel>
                <Input
                  id="perfil-nombre"
                  value={`${inicial.nombres} ${inicial.apellidos}`}
                  disabled
                  readOnly
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="perfil-correo">
                  Correo electrónico
                </FieldLabel>
                <Input
                  id="perfil-correo"
                  type="email"
                  value={correo}
                  onChange={(e) => {
                    setCorreo(e.target.value)
                    setActualizado(false)
                    setError(null)
                  }}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="perfil-telefono">Teléfono</FieldLabel>
                <Input
                  id="perfil-telefono"
                  value={telefono}
                  onChange={(e) => {
                    setTelefono(e.target.value)
                    setActualizado(false)
                    setError(null)
                  }}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="perfil-barrio">Barrio</FieldLabel>
                <Input
                  id="perfil-barrio"
                  value={barrio}
                  onChange={(e) => {
                    setBarrio(e.target.value)
                    setActualizado(false)
                    setError(null)
                  }}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="perfil-direccion">
                  Dirección de residencia
                </FieldLabel>
                <Input
                  id="perfil-direccion"
                  value={direccion}
                  onChange={(e) => {
                    setDireccion(e.target.value)
                    setActualizado(false)
                    setError(null)
                  }}
                />
              </Field>
            </FieldGroup>

            {error ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            ) : null}
          </CardContent>

          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            {actualizado ? (
              <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <CheckCircle weight="fill" />
                Datos actualizados correctamente
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">
                {inicial.ciudad}, {inicial.departamento}
              </span>
            )}
            <Button type="submit">Guardar cambios</Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
