"use client"

import * as React from "react"
import { toast } from "sonner"
import { CheckCircle } from "@phosphor-icons/react"
import {
  ESTUDIANTES_MATRICULADOS_MOCK,
  EVALUACIONES_MOCK,
  GRUPOS_MOCK,
  INDICADORES_MOCK,
  NIVELES_CUALITATIVOS,
  type NivelCualitativo,
} from "@/lib/mocks/siga-mock-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { NativeSelect } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"

const GRUPOS_DOCENTE = GRUPOS_MOCK.filter((g) => g.educadorId === "edu-1")

export function EvaluacionesView() {
  const [grupoId, setGrupoId] = React.useState(GRUPOS_DOCENTE[0]?.id ?? "")
  const estudiantesGrupo = ESTUDIANTES_MATRICULADOS_MOCK.filter(
    (e) => e.grupoId === grupoId
  )
  const [estudianteId, setEstudianteId] = React.useState(
    estudiantesGrupo[0]?.id ?? ""
  )

  const grupoActual =
    GRUPOS_DOCENTE.find((g) => g.id === grupoId) ?? GRUPOS_DOCENTE[0]
  const estudianteActual =
    estudiantesGrupo.find((e) => e.id === estudianteId) ?? estudiantesGrupo[0]

  const indicadoresPrograma = INDICADORES_MOCK.filter(
    (i) => i.programaId === grupoActual?.programaId && i.activo
  )

  const [niveles, setNiveles] = React.useState<Record<string, NivelCualitativo>>(
    () => {
      const map: Record<string, NivelCualitativo> = {}
      for (const ev of EVALUACIONES_MOCK) {
        map[`${ev.estudianteId}:${ev.indicadorId}`] = ev.nivel
      }
      return map
    }
  )
  const [observaciones, setObservaciones] = React.useState(
    EVALUACIONES_MOCK[0]?.observaciones ?? ""
  )
  const [guardado, setGuardado] = React.useState(false)

  function handleGrupoChange(nuevoGrupoId: string) {
    setGrupoId(nuevoGrupoId)
    const primero = ESTUDIANTES_MATRICULADOS_MOCK.find(
      (e) => e.grupoId === nuevoGrupoId
    )
    setEstudianteId(primero?.id ?? "")
    setGuardado(false)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setGuardado(true)
    toast.success("Evaluación cualitativa registrada")
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">
          Evaluación Cualitativa
        </h1>
        <p className="text-sm text-muted-foreground">
          Valoración por indicadores del programa en escala Bajo a Superior.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Estudiante y grupo</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="eval-grupo">Grupo asignado</FieldLabel>
                <NativeSelect
                  id="eval-grupo"
                  value={grupoId}
                  onChange={(e) => handleGrupoChange(e.target.value)}
                >
                  {GRUPOS_DOCENTE.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.codigo} · {g.nombre}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="eval-estudiante">Estudiante</FieldLabel>
                <NativeSelect
                  id="eval-estudiante"
                  value={estudianteActual?.id ?? ""}
                  onChange={(e) => {
                    setEstudianteId(e.target.value)
                    setGuardado(false)
                  }}
                >
                  {estudiantesGrupo.map((est) => (
                    <option key={est.id} value={est.id}>
                      {est.nombres} {est.apellidos}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Indicadores del programa</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {indicadoresPrograma.map((ind) => {
              const key = `${estudianteActual?.id ?? ""}:${ind.id}`
              const valor = niveles[key] ?? 3
              return (
                <div
                  key={ind.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-col gap-0.5">
                    <FieldLabel htmlFor={`nivel-${ind.id}`}>
                      Nivel para {ind.nombre}
                    </FieldLabel>
                    <p className="text-xs text-muted-foreground">
                      {ind.descripcion}
                    </p>
                  </div>
                  <div className="w-full shrink-0 sm:w-44">
                    <NativeSelect
                      id={`nivel-${ind.id}`}
                      value={String(valor)}
                      onChange={(e) => {
                        setNiveles((prev) => ({
                          ...prev,
                          [key]: Number(e.target.value) as NivelCualitativo,
                        }))
                        setGuardado(false)
                      }}
                    >
                      {NIVELES_CUALITATIVOS.map((n) => (
                        <option key={n.valor} value={String(n.valor)}>
                          {n.valor} · {n.etiqueta}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                </div>
              )
            })}

            <Field>
              <FieldLabel htmlFor="eval-observaciones">
                Observaciones generales
              </FieldLabel>
              <Textarea
                id="eval-observaciones"
                rows={3}
                value={observaciones}
                onChange={(e) => {
                  setObservaciones(e.target.value)
                  setGuardado(false)
                }}
              />
            </Field>
          </CardContent>

          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            {guardado ? (
              <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <CheckCircle weight="fill" />
                Evaluación registrada para{" "}
                {estudianteActual
                  ? `${estudianteActual.nombres} ${estudianteActual.apellidos}`
                  : "el estudiante"}
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">
                Escala: 1 Bajo · 2 Básico · 3 Alto · 4 Superior
              </span>
            )}
            <Button type="submit">Guardar evaluación</Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
