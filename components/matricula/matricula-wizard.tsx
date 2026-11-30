"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"
import { DEPARTAMENTOS_COLOMBIA } from "@/lib/schemas/geografia.schemas"
import {
  GRUPOS_MOCK,
  PROGRAMAS_CATALOGO_MOCK,
  type GrupoMock,
  type ProgramaCatalogoMock,
} from "@/lib/mocks/siga-mock-data"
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import {
  MatriculaConfirmacion,
  type ConfirmacionMatricula,
} from "./matricula-confirmacion"
import {
  MatriculaDatosEstudianteCard,
  type MatriculaDatosState,
} from "./matricula-datos-estudiante"

interface MatriculaFormState extends MatriculaDatosState {
  programaId: string
  grupoId: string
  acudienteNombre: string
  acudienteDocumento: string
  acudienteTelefono: string
  aceptaDatos: boolean
}

const INITIAL_FORM: MatriculaFormState = {
  tipoDocumento: "CC",
  numeroDocumento: "",
  nombres: "",
  apellidos: "",
  correo: "",
  telefono: "",
  fechaNacimiento: "",
  genero: "Femenino",
  departamento: "Risaralda",
  ciudad: "Pereira",
  barrio: "",
  direccion: "",
  programaId: PROGRAMAS_CATALOGO_MOCK[0].id,
  grupoId: GRUPOS_MOCK[0].id,
  acudienteNombre: "",
  acudienteDocumento: "",
  acudienteTelefono: "",
  aceptaDatos: false,
}

function calcularEdad(fechaNacimiento: string): number | null {
  if (!fechaNacimiento) return null
  const nacimiento = new Date(`${fechaNacimiento}T00:00:00`)
  if (Number.isNaN(nacimiento.getTime())) return null

  const hoy = new Date()
  let edad = hoy.getFullYear() - nacimiento.getFullYear()
  const mesDiff = hoy.getMonth() - nacimiento.getMonth()
  if (mesDiff < 0 || (mesDiff === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad -= 1
  }
  return edad >= 0 ? edad : null
}

function validarFormularioMatricula(
  form: MatriculaFormState,
  edadCalculada: number | null,
  programa: ProgramaCatalogoMock,
  grupo: GrupoMock | undefined
): string | null {
  const camposRequeridos = [
    form.numeroDocumento,
    form.nombres,
    form.apellidos,
    form.correo,
    form.telefono,
    form.fechaNacimiento,
    form.barrio,
    form.direccion,
  ]
  if (camposRequeridos.some((c) => !c.trim())) {
    return "Completa todos los campos obligatorios de identificación y residencia."
  }
  if (edadCalculada === null) {
    return "Ingresa una fecha de nacimiento válida."
  }
  if (
    edadCalculada < 18 &&
    (!form.acudienteNombre.trim() ||
      !form.acudienteDocumento.trim() ||
      !form.acudienteTelefono.trim())
  ) {
    return "Para menores de 18 años son obligatorios los datos del acudiente."
  }
  if (edadCalculada < programa.edadMinima || edadCalculada > programa.edadMaxima) {
    return `Tu edad (${edadCalculada} años) no cumple el rango de edad permitido para ${programa.nombre} (${programa.edadMinima} a ${programa.edadMaxima} años).`
  }
  if (!grupo || grupo.matriculados >= grupo.cupoMaximo) {
    return "El grupo seleccionado no cuenta con cupos disponibles."
  }
  if (!form.aceptaDatos) {
    return "Debes autorizar la política de tratamiento de datos personales."
  }
  return null
}

export function MatriculaWizard() {
  const [form, setForm] = React.useState<MatriculaFormState>(INITIAL_FORM)
  const [error, setError] = React.useState<string | null>(null)
  const [confirmacion, setConfirmacion] =
    React.useState<ConfirmacionMatricula | null>(null)

  const edadCalculada = calcularEdad(form.fechaNacimiento)
  const esMenor = edadCalculada !== null && edadCalculada < 18
  const programaSeleccionado =
    PROGRAMAS_CATALOGO_MOCK.find((p) => p.id === form.programaId) ??
    PROGRAMAS_CATALOGO_MOCK[0]
  const gruposDelPrograma = GRUPOS_MOCK.filter(
    (g) => g.programaId === programaSeleccionado.id
  )
  const grupoSeleccionado =
    gruposDelPrograma.find((g) => g.id === form.grupoId) ?? gruposDelPrograma[0]

  function updateField<K extends keyof MatriculaFormState>(
    key: K,
    value: MatriculaFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setError(null)
  }

  function handleDepartamentoChange(departamento: string) {
    const ciudades =
      DEPARTAMENTOS_COLOMBIA.find((d) => d.departamento === departamento)
        ?.ciudades ?? []
    setForm((prev) => ({ ...prev, departamento, ciudad: ciudades[0] ?? "" }))
    setError(null)
  }

  function handleProgramaChange(programaId: string) {
    const primerGrupo = GRUPOS_MOCK.find((g) => g.programaId === programaId)
    setForm((prev) => ({ ...prev, programaId, grupoId: primerGrupo?.id ?? "" }))
    setError(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errorMsg = validarFormularioMatricula(
      form,
      edadCalculada,
      programaSeleccionado,
      grupoSeleccionado
    )
    if (errorMsg) {
      setError(errorMsg)
      return
    }
    if (!grupoSeleccionado) return

    const sufijo = form.numeroDocumento.trim().slice(-4) || "2026"
    setConfirmacion({
      codigoMatricula: `MAT-2026-${sufijo}`,
      estudianteNombre: `${form.nombres.trim()} ${form.apellidos.trim()}`,
      correo: form.correo.trim(),
      programa: programaSeleccionado,
      grupo: grupoSeleccionado,
      claveTemporal: `SigaLT#${sufijo}`,
    })
    toast.success("Matrícula registrada correctamente")
  }

  if (confirmacion) {
    return (
      <MatriculaConfirmacion
        confirmacion={confirmacion}
        onReset={() => {
          setConfirmacion(null)
          setForm(INITIAL_FORM)
        }}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      <MatriculaDatosEstudianteCard
        form={form}
        edadCalculada={edadCalculada}
        onFieldChange={updateField}
        onDepartamentoChange={handleDepartamentoChange}
      />

      {esMenor ? (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>2. Representante legal o acudiente</CardTitle>
            <CardDescription>
              Requerido para aspirantes menores de 18 años.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="acudiente-nombre">
                  Nombre del acudiente
                </FieldLabel>
                <Input
                  id="acudiente-nombre"
                  value={form.acudienteNombre}
                  onChange={(e) => updateField("acudienteNombre", e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="acudiente-documento">
                  Documento del acudiente
                </FieldLabel>
                <Input
                  id="acudiente-documento"
                  value={form.acudienteDocumento}
                  onChange={(e) =>
                    updateField("acudienteDocumento", e.target.value)
                  }
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="acudiente-telefono">
                  Teléfono del acudiente
                </FieldLabel>
                <Input
                  id="acudiente-telefono"
                  value={form.acudienteTelefono}
                  onChange={(e) =>
                    updateField("acudienteTelefono", e.target.value)
                  }
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Programa y grupo</CardTitle>
          <CardDescription>
            Selección según rango de edad y cupos disponibles.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="programa-formativo">
                Programa formativo
              </FieldLabel>
              <NativeSelect
                id="programa-formativo"
                value={form.programaId}
                onChange={(e) => handleProgramaChange(e.target.value)}
              >
                {PROGRAMAS_CATALOGO_MOCK.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({p.edadMinima} a {p.edadMaxima} años)
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel htmlFor="grupo-disponible">Grupo disponible</FieldLabel>
              <NativeSelect
                id="grupo-disponible"
                value={grupoSeleccionado?.id ?? ""}
                onChange={(e) => updateField("grupoId", e.target.value)}
              >
                {gruposDelPrograma.map((grupo) => {
                  const cupos = Math.max(0, grupo.cupoMaximo - grupo.matriculados)
                  return (
                    <option key={grupo.id} value={grupo.id}>
                      {grupo.codigo} · {grupo.nombre} (
                      {cupos === 0 ? "Sin cupos" : `${cupos} cupos`})
                    </option>
                  )
                })}
              </NativeSelect>
            </Field>
          </FieldGroup>

          {grupoSeleccionado ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              <span>
                {grupoSeleccionado.salon} · {grupoSeleccionado.horario}
              </span>
              <Badge
                variant={
                  grupoSeleccionado.matriculados >= grupoSeleccionado.cupoMaximo
                    ? "destructive"
                    : "secondary"
                }
              >
                {grupoSeleccionado.matriculados >= grupoSeleccionado.cupoMaximo
                  ? "Grupo completo"
                  : `${grupoSeleccionado.cupoMaximo - grupoSeleccionado.matriculados} cupos libres`}
              </Badge>
            </div>
          ) : null}

          <label className="flex items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.aceptaDatos}
              onChange={(e) => updateField("aceptaDatos", e.target.checked)}
              className="mt-1 size-4 accent-primary"
            />
            <span className="text-muted-foreground">
              Autorizo el tratamiento de datos personales conforme a la{" "}
              <Link
                href="/privacidad"
                className="font-medium text-primary underline underline-offset-4"
              >
                política de tratamiento de datos
              </Link>
              .
            </span>
          </label>

          {error ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="flex justify-end border-t pt-4">
          <Button type="submit" size="lg">
            Completar matrícula
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
