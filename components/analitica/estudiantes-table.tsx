"use client"

import * as React from "react"
import { toast } from "sonner"
import { DownloadSimple, Printer } from "@phosphor-icons/react"
import {
  ESTUDIANTES_MATRICULADOS_MOCK,
  GRUPOS_MOCK,
  PROGRAMAS_CATALOGO_MOCK,
} from "@/lib/mocks/siga-mock-data"
import {
  descargarContenidoArchivo,
  generarCsvEstudiantes,
  generarExcelHtmlEstudiantes,
} from "@/lib/utils/export-estudiantes"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

const CIUDADES_DISPONIBLES = Array.from(
  new Set(ESTUDIANTES_MATRICULADOS_MOCK.map((e) => e.ciudad))
)

export function EstudiantesTable() {
  const [programaId, setProgramaId] = React.useState("todos")
  const [grupoId, setGrupoId] = React.useState("todos")
  const [genero, setGenero] = React.useState("todos")
  const [ciudad, setCiudad] = React.useState("todos")
  const [textoDireccion, setTextoDireccion] = React.useState("")

  const gruposDisponibles =
    programaId === "todos"
      ? GRUPOS_MOCK
      : GRUPOS_MOCK.filter((g) => g.programaId === programaId)

  const consulta = textoDireccion.trim().toLowerCase()
  const estudiantesFiltrados = ESTUDIANTES_MATRICULADOS_MOCK.filter((e) => {
    if (programaId !== "todos" && e.programaId !== programaId) return false
    if (grupoId !== "todos" && e.grupoId !== grupoId) return false
    if (genero !== "todos" && e.genero !== genero) return false
    if (ciudad !== "todos" && e.ciudad !== ciudad) return false
    if (
      consulta &&
      !`${e.barrio} ${e.direccion} ${e.nombres} ${e.apellidos}`
        .toLowerCase()
        .includes(consulta)
    ) {
      return false
    }
    return true
  })

  function handleExportCsv() {
    descargarContenidoArchivo(
      generarCsvEstudiantes(estudiantesFiltrados),
      "estudiantes-siga-lt.csv",
      "text/csv;charset=utf-8;"
    )
    toast.success("Archivo CSV descargado")
  }

  function handleExportExcel() {
    descargarContenidoArchivo(
      generarExcelHtmlEstudiantes(estudiantesFiltrados),
      "estudiantes-siga-lt.xls",
      "application/vnd.ms-excel"
    )
    toast.success("Archivo Excel descargado")
  }

  function handleExportPdf() {
    window.print()
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Directorio de Estudiantes
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onPress={handleExportCsv}>
            <DownloadSimple data-icon="inline-start" />
            Exportar CSV
          </Button>
          <Button type="button" variant="outline" size="sm" onPress={handleExportExcel}>
            <DownloadSimple data-icon="inline-start" />
            Exportar Excel
          </Button>
          <Button type="button" size="sm" onPress={handleExportPdf}>
            <Printer data-icon="inline-start" />
            Exportar PDF
          </Button>
        </div>
      </div>

      <Card className="w-full gap-0 overflow-hidden border border-border py-0 shadow-sm">
        <CardHeader className="border-b px-6 py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <CardTitle>Estudiantes matriculados</CardTitle>
              <span className="text-xs font-medium text-muted-foreground">
                {estudiantesFiltrados.length} registros
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <NativeSelect
                aria-label="Filtrar por programa"
                value={programaId}
                onChange={(e) => {
                  setProgramaId(e.target.value)
                  setGrupoId("todos")
                }}
              >
                <option value="todos">Todos los programas</option>
                {PROGRAMAS_CATALOGO_MOCK.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </NativeSelect>

              <NativeSelect
                aria-label="Filtrar por grupo"
                value={grupoId}
                onChange={(e) => setGrupoId(e.target.value)}
              >
                <option value="todos">Todos los grupos</option>
                {gruposDisponibles.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.codigo}
                  </option>
                ))}
              </NativeSelect>

              <NativeSelect
                aria-label="Filtrar por género"
                value={genero}
                onChange={(e) => setGenero(e.target.value)}
              >
                <option value="todos">Todos los géneros</option>
                <option value="Femenino">Femenino</option>
                <option value="Masculino">Masculino</option>
                <option value="No binario">No binario</option>
              </NativeSelect>

              <NativeSelect
                aria-label="Filtrar por ciudad"
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
              >
                <option value="todos">Todas las ciudades</option>
                {CIUDADES_DISPONIBLES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </NativeSelect>

              <Input
                aria-label="Buscar por barrio o dirección"
                value={textoDireccion}
                onChange={(e) => setTextoDireccion(e.target.value)}
                placeholder="Barrio, dirección o nombre..."
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table aria-label="Estudiantes matriculados">
            <TableHeader>
              <TableHead isRowHeader className="pl-6">
                Estudiante
              </TableHead>
              <TableHead>Documento</TableHead>
              <TableHead>Programa y grupo</TableHead>
              <TableHead>Género</TableHead>
              <TableHead>Ubicación</TableHead>
              <TableHead className="pr-6 text-right">Estado</TableHead>
            </TableHeader>
            <TableBody>
              {estudiantesFiltrados.map((estudiante) => (
                <TableRow key={estudiante.id}>
                  <TableCell className="pl-6">
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {estudiante.nombres} {estudiante.apellidos}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {estudiante.correo}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {estudiante.tipoDocumento} {estudiante.numeroDocumento}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col text-xs">
                      <span className="font-medium">
                        {estudiante.programaNombre}
                      </span>
                      <span className="text-muted-foreground">
                        {estudiante.grupoCodigo}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{estudiante.genero}</TableCell>
                  <TableCell>
                    <div className="flex flex-col text-xs">
                      <span className="font-medium">
                        {estudiante.ciudad} · {estudiante.barrio}
                      </span>
                      <span className="text-muted-foreground">
                        {estudiante.direccion}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Badge
                      variant={
                        estudiante.estadoMatricula === "Activa"
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {estudiante.estadoMatricula}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
