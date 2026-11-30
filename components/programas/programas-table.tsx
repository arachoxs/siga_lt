"use client"

import * as React from "react"
import { ListChecks, MagnifyingGlass } from "@phosphor-icons/react"
import {
  INDICADORES_MOCK,
  PROGRAMAS_CATALOGO_MOCK,
  type IndicadorMock,
  type ProgramaCatalogoMock,
} from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { IndicadoresDialog } from "./indicadores-dialog"

interface ProgramasTableProps {
  extraProgramas?: readonly ProgramaCatalogoMock[]
}

export function ProgramasTable({ extraProgramas = [] }: ProgramasTableProps) {
  const [busqueda, setBusqueda] = React.useState("")
  const [estados, setEstados] = React.useState<Record<string, boolean>>({})
  const [indicadores, setIndicadores] = React.useState<IndicadorMock[]>([
    ...INDICADORES_MOCK,
  ])
  const [programaActivoModal, setProgramaActivoModal] =
    React.useState<ProgramaCatalogoMock | null>(null)

  const programas = [...extraProgramas, ...PROGRAMAS_CATALOGO_MOCK].map((p) => ({
    ...p,
    activo: estados[p.id] ?? p.activo,
  }))

  const filtro = busqueda.trim().toLowerCase()
  const programasFiltrados = filtro
    ? programas.filter((p) => p.nombre.toLowerCase().includes(filtro))
    : programas

  function toggleProgramaEstado(programa: ProgramaCatalogoMock) {
    setEstados((prev) => ({
      ...prev,
      [programa.id]: !(prev[programa.id] ?? programa.activo),
    }))
  }

  function handleToggleIndicador(indicadorId: string) {
    setIndicadores((prev) =>
      prev.map((ind) =>
        ind.id === indicadorId ? { ...ind, activo: !ind.activo } : ind
      )
    )
  }

  function handleAddIndicador(
    programaId: string,
    nombre: string,
    descripcion: string
  ) {
    setIndicadores((prev) => [
      ...prev,
      {
        id: `ind-custom-${Date.now()}`,
        programaId,
        nombre,
        descripcion,
        activo: true,
      },
    ])
  }

  const indicadoresProgramaSeleccionado = programaActivoModal
    ? indicadores.filter((i) => i.programaId === programaActivoModal.id)
    : []

  return (
    <>
      <Card className="w-full gap-0 overflow-hidden border border-border py-0 shadow-sm">
        <CardHeader className="border-b px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Programas registrados</CardTitle>
            <div className="relative w-full sm:w-64">
              <MagnifyingGlass className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar programa..."
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table aria-label="Programas formativos">
            <TableHeader>
              <TableHead isRowHeader className="pl-6">
                Programa
              </TableHead>
              <TableHead>Rango de edad</TableHead>
              <TableHead>Cupos</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="pr-6 text-right">Acciones</TableHead>
            </TableHeader>
            <TableBody>
              {programasFiltrados.map((programa) => (
                <TableRow key={programa.id}>
                  <TableCell className="pl-6">
                    <div className="flex flex-col">
                      <span className="font-medium">{programa.nombre}</span>
                      <span className="line-clamp-1 max-w-sm text-xs text-muted-foreground">
                        {programa.descripcion}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {programa.edadMinima} - {programa.edadMaxima} años
                  </TableCell>
                  <TableCell className="text-sm">
                    {programa.cuposDisponibles} / {programa.cupoTotal}
                  </TableCell>
                  <TableCell>
                    <Badge variant={programa.activo ? "secondary" : "outline"}>
                      {programa.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onPress={() => setProgramaActivoModal(programa)}
                      >
                        <ListChecks data-icon="inline-start" />
                        Indicadores
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onPress={() => toggleProgramaEstado(programa)}
                      >
                        {programa.activo ? "Desactivar" : "Activar"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <IndicadoresDialog
        programa={programaActivoModal}
        indicadores={indicadoresProgramaSeleccionado}
        onClose={() => setProgramaActivoModal(null)}
        onToggleIndicador={handleToggleIndicador}
        onAddIndicador={handleAddIndicador}
      />
    </>
  )
}
