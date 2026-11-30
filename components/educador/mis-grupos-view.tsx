"use client"

import * as React from "react"
import { CalendarBlank, MapPin, Users } from "@phosphor-icons/react"
import {
  ESTUDIANTES_MATRICULADOS_MOCK,
  GRUPOS_MOCK,
} from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const GRUPOS_DOCENTE = GRUPOS_MOCK.filter((g) => g.educadorId === "edu-1")

export function MisGruposView() {
  const [grupoSeleccionadoId, setGrupoSeleccionadoId] = React.useState(
    GRUPOS_DOCENTE[0]?.id ?? ""
  )

  const grupoActivo =
    GRUPOS_DOCENTE.find((g) => g.id === grupoSeleccionadoId) ?? GRUPOS_DOCENTE[0]

  const estudiantesDelGrupo = grupoActivo
    ? ESTUDIANTES_MATRICULADOS_MOCK.filter((e) => e.grupoId === grupoActivo.id)
    : []

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Mis Grupos</h1>
        <p className="text-sm text-muted-foreground">
          Grupos formativos asignados · Periodo 2026-2
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {GRUPOS_DOCENTE.map((grupo) => {
          const activo = grupo.id === grupoActivo?.id
          return (
            <Card
              key={grupo.id}
              className={activo ? "border-primary/50 ring-1 ring-primary/20" : ""}
            >
              <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-primary">
                    {grupo.codigo}
                  </span>
                  <CardTitle className="mt-0.5 text-base">{grupo.nombre}</CardTitle>
                </div>
                <Badge variant="secondary">
                  {grupo.matriculados} / {grupo.cupoMaximo}
                </Badge>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-primary" />
                  <span>{grupo.salon}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CalendarBlank className="size-3.5 text-primary" />
                  <span>{grupo.horario}</span>
                </div>
                <div className="pt-2">
                  <Button
                    type="button"
                    size="xs"
                    variant={activo ? "default" : "outline"}
                    onPress={() => setGrupoSeleccionadoId(grupo.id)}
                  >
                    <Users data-icon="inline-start" />
                    Ver estudiantes · {grupo.codigo}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {grupoActivo ? (
        <Card className="gap-0 overflow-hidden border border-border py-0 shadow-sm">
          <CardHeader className="border-b px-6 py-4">
            <CardTitle>
              Estudiantes inscritos · {grupoActivo.codigo} ({grupoActivo.nombre})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table aria-label="Estudiantes del grupo">
              <TableHeader>
                <TableHead isRowHeader className="pl-6">
                  Estudiante
                </TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Edad</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead className="pr-6 text-right">Estado</TableHead>
              </TableHeader>
              <TableBody>
                {estudiantesDelGrupo.map((est) => (
                  <TableRow key={est.id}>
                    <TableCell className="pl-6 font-medium">
                      {est.nombres} {est.apellidos}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {est.tipoDocumento} {est.numeroDocumento}
                    </TableCell>
                    <TableCell className="text-sm">{est.edad} años</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {est.correo} · {est.telefono}
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Badge
                        variant={
                          est.estadoMatricula === "Activa"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {est.estadoMatricula}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
