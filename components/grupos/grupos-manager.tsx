"use client"

import * as React from "react"
import { ChalkboardTeacher, Plus } from "@phosphor-icons/react"
import {
  EDUCADORES_DIRECTORIO_MOCK,
  GRUPOS_MOCK,
  PROGRAMAS_CATALOGO_MOCK,
  type GrupoMock,
} from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { NativeSelect } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AsignarEducadorDialog, NuevoGrupoDialog } from "./grupo-dialogs"

export function GruposManager() {
  const [grupos, setGrupos] = React.useState<GrupoMock[]>([...GRUPOS_MOCK])
  const [escuelaFiltro, setEscuelaFiltro] = React.useState("todos")
  const [nuevoModalOpen, setNuevoModalOpen] = React.useState(false)
  const [grupoParaEducador, setGrupoParaEducador] =
    React.useState<GrupoMock | null>(null)

  const gruposFiltrados =
    escuelaFiltro === "todos"
      ? grupos
      : grupos.filter((g) => g.programaId === escuelaFiltro)

  function handleCrearGrupo(nuevoGrupo: GrupoMock) {
    setGrupos((prev) => [nuevoGrupo, ...prev])
  }

  function handleAsignarEducador(grupoId: string, educadorId: string) {
    const educador = EDUCADORES_DIRECTORIO_MOCK.find((e) => e.id === educadorId)
    if (!educador) return

    setGrupos((prev) =>
      prev.map((g) =>
        g.id === grupoId
          ? {
              ...g,
              educadorId: educador.id,
              educadorNombre: educador.nombreCompleto,
            }
          : g
      )
    )
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Gestión de Grupos y Horarios
          </h1>
        </div>
        <Button type="button" onPress={() => setNuevoModalOpen(true)}>
          <Plus data-icon="inline-start" />
          Nuevo grupo
        </Button>
      </div>

      <Card className="w-full gap-0 overflow-hidden border border-border py-0 shadow-sm">
        <CardHeader className="border-b px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Grupos activos · Periodo 2026-2</CardTitle>
            <div className="w-full sm:w-64">
              <NativeSelect
                aria-label="Filtrar por escuela"
                value={escuelaFiltro}
                onChange={(e) => setEscuelaFiltro(e.target.value)}
              >
                <option value="todos">Todas las escuelas</option>
                {PROGRAMAS_CATALOGO_MOCK.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table aria-label="Grupos culturales">
            <TableHeader>
              <TableHead isRowHeader className="pl-6">
                Grupo
              </TableHead>
              <TableHead>Salón y horario</TableHead>
              <TableHead>Cupos</TableHead>
              <TableHead>Educador</TableHead>
              <TableHead className="pr-6 text-right">Acciones</TableHead>
            </TableHeader>
            <TableBody>
              {gruposFiltrados.map((grupo) => {
                const lleno = grupo.matriculados >= grupo.cupoMaximo
                return (
                  <TableRow key={grupo.id}>
                    <TableCell className="pl-6">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-xs text-primary">
                          {grupo.codigo}
                        </span>
                        <span className="font-medium">{grupo.nombre}</span>
                        <span className="text-xs text-muted-foreground">
                          {grupo.programaNombre}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col text-xs">
                        <span className="font-medium text-foreground">
                          {grupo.salon}
                        </span>
                        <span className="text-muted-foreground">
                          {grupo.horario}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={lleno ? "destructive" : "secondary"}>
                        {grupo.matriculados} / {grupo.cupoMaximo}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {grupo.educadorNombre}
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onPress={() => setGrupoParaEducador(grupo)}
                      >
                        <ChalkboardTeacher data-icon="inline-start" />
                        Asignar educador
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <NuevoGrupoDialog
        isOpen={nuevoModalOpen}
        onOpenChange={setNuevoModalOpen}
        onCrearGrupo={handleCrearGrupo}
      />

      <AsignarEducadorDialog
        grupo={grupoParaEducador}
        onClose={() => setGrupoParaEducador(null)}
        onAsignar={handleAsignarEducador}
      />
    </div>
  )
}
