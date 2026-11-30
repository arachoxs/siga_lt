"use client"

import * as React from "react"
import { toast } from "sonner"
import { CheckCircle, Plus } from "@phosphor-icons/react"
import {
  ASISTENCIA_MOCK,
  CLASES_SESIONES_MOCK,
  ESTUDIANTES_MATRICULADOS_MOCK,
  GRUPOS_MOCK,
  type AsistenciaRegistroMock,
  type ClaseSesionMock,
  type EstadoAsistencia,
} from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const GRUPOS_DOCENTE = GRUPOS_MOCK.filter((g) => g.educadorId === "edu-1")

export function AsistenciaView() {
  const [grupoId, setGrupoId] = React.useState(GRUPOS_DOCENTE[0]?.id ?? "")
  const [sesiones, setSesiones] = React.useState<ClaseSesionMock[]>([
    ...CLASES_SESIONES_MOCK,
  ])
  const [registros, setRegistros] = React.useState<AsistenciaRegistroMock[]>([
    ...ASISTENCIA_MOCK,
  ])
  const [claseId, setClaseId] = React.useState(CLASES_SESIONES_MOCK[0]?.id ?? "")
  const [modalOpen, setModalOpen] = React.useState(false)
  const [nuevaFecha, setNuevaFecha] = React.useState("2026-11-28")
  const [nuevoTema, setNuevoTema] = React.useState("")
  const [guardadoConfirmado, setGuardadoConfirmado] = React.useState(false)

  const sesionesGrupo = sesiones.filter((s) => s.grupoId === grupoId)
  const sesionActiva =
    sesionesGrupo.find((s) => s.id === claseId) ?? sesionesGrupo[0]
  const estudiantes = ESTUDIANTES_MATRICULADOS_MOCK.filter(
    (e) => e.grupoId === grupoId
  )

  function getRegistroEstudiante(estudianteId: string): {
    estado: EstadoAsistencia
    motivo: string
  } {
    const found = registros.find(
      (r) => r.claseId === sesionActiva?.id && r.estudianteId === estudianteId
    )
    return {
      estado: found?.estado ?? "Presente",
      motivo: found?.motivo ?? "",
    }
  }

  function updateAsistencia(
    estudianteId: string,
    estado: EstadoAsistencia,
    motivo?: string
  ) {
    if (!sesionActiva) return
    setGuardadoConfirmado(false)
    setRegistros((prev) => {
      const idx = prev.findIndex(
        (r) => r.claseId === sesionActiva.id && r.estudianteId === estudianteId
      )
      const actualizado: AsistenciaRegistroMock = {
        claseId: sesionActiva.id,
        estudianteId,
        estado,
        motivo: motivo ?? prev[idx]?.motivo ?? "",
      }
      if (idx === -1) return [...prev, actualizado]
      return prev.map((r, i) => (i === idx ? actualizado : r))
    })
  }

  function handleCrearSesion(e: React.FormEvent) {
    e.preventDefault()
    if (!nuevoTema.trim()) return

    const nueva: ClaseSesionMock = {
      id: `cls-${Date.now()}`,
      grupoId,
      fecha: nuevaFecha,
      tema: nuevoTema.trim(),
    }
    setSesiones((prev) => [...prev, nueva])
    setClaseId(nueva.id)
    setNuevoTema("")
    setModalOpen(false)
    toast.success("Sesión de clase creada")
  }

  function calcularPorcentaje(estudianteId: string): number {
    if (sesionesGrupo.length === 0) return 100
    const presentes = sesionesGrupo.filter((s) => {
      const reg = registros.find(
        (r) => r.claseId === s.id && r.estudianteId === estudianteId
      )
      return !reg || reg.estado !== "Ausente"
    }).length
    return Math.round((presentes / sesionesGrupo.length) * 100)
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Control de Asistencia
          </h1>
        </div>
        <Button type="button" onPress={() => setModalOpen(true)}>
          <Plus data-icon="inline-start" />
          Registrar sesión
        </Button>
      </div>

      <Card className="mb-6 gap-0 overflow-hidden border border-border py-0 shadow-sm">
        <CardHeader className="border-b px-6 py-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="asistencia-grupo">Grupo</FieldLabel>
              <NativeSelect
                id="asistencia-grupo"
                value={grupoId}
                onChange={(e) => {
                  const nextGrupo = e.target.value
                  setGrupoId(nextGrupo)
                  const firstSesion = sesiones.find((s) => s.grupoId === nextGrupo)
                  if (firstSesion) setClaseId(firstSesion.id)
                  setGuardadoConfirmado(false)
                }}
              >
                {GRUPOS_DOCENTE.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.codigo} · {g.nombre}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel htmlFor="asistencia-sesion">Sesión de clase</FieldLabel>
              <NativeSelect
                id="asistencia-sesion"
                value={sesionActiva?.id ?? ""}
                onChange={(e) => {
                  setClaseId(e.target.value)
                  setGuardadoConfirmado(false)
                }}
              >
                {sesionesGrupo.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fecha} · {s.tema}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table aria-label="Toma de asistencia">
            <TableHeader>
              <TableHead isRowHeader className="pl-6">
                Estudiante
              </TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Observación / Justificación</TableHead>
              <TableHead className="pr-6 text-right">Asistencia periodo</TableHead>
            </TableHeader>
            <TableBody>
              {estudiantes.map((est) => {
                const nombreCompleto = `${est.nombres} ${est.apellidos}`
                const actual = getRegistroEstudiante(est.id)
                const pct = calcularPorcentaje(est.id)
                return (
                  <TableRow key={est.id}>
                    <TableCell className="pl-6 font-medium">
                      {nombreCompleto}
                    </TableCell>
                    <TableCell className="w-44">
                      <NativeSelect
                        aria-label={`Asistencia de ${nombreCompleto}`}
                        value={actual.estado}
                        onChange={(e) =>
                          updateAsistencia(
                            est.id,
                            e.target.value as EstadoAsistencia,
                            actual.motivo
                          )
                        }
                      >
                        <option value="Presente">Presente</option>
                        <option value="Ausente">Ausente</option>
                        <option value="Justificada">Justificada</option>
                      </NativeSelect>
                    </TableCell>
                    <TableCell>
                      <Input
                        aria-label={`Observación de asistencia ${nombreCompleto}`}
                        value={actual.motivo}
                        onChange={(e) =>
                          updateAsistencia(est.id, actual.estado, e.target.value)
                        }
                        placeholder="Motivo o novedad..."
                      />
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Badge variant={pct >= 80 ? "secondary" : "destructive"}>
                        {pct}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4">
            {guardadoConfirmado ? (
              <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <CheckCircle weight="fill" />
                Asistencia guardada para la sesión seleccionada
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">
                {sesionActiva
                  ? `${sesionActiva.fecha} · ${sesionActiva.tema}`
                  : "Sin sesiones"}
              </span>
            )}
            <Button
              type="button"
              onPress={() => {
                setGuardadoConfirmado(true)
                toast.success("Asistencia guardada")
              }}
            >
              Guardar asistencia
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog isOpen={modalOpen} onOpenChange={setModalOpen}>
        <DialogHeader>
          <DialogTitle>Nueva sesión de clase</DialogTitle>
          <DialogDescription>
            Registra la fecha y temática trabajada con el grupo.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCrearSesion} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="clase-fecha">Fecha</FieldLabel>
              <Input
                id="clase-fecha"
                type="date"
                value={nuevaFecha}
                onChange={(e) => setNuevaFecha(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="clase-tema">Tema de la clase</FieldLabel>
              <Input
                id="clase-tema"
                value={nuevoTema}
                onChange={(e) => setNuevoTema(e.target.value)}
                placeholder="Ej. Estudio de sombreado en tinta china"
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onPress={() => setModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">Crear clase</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
