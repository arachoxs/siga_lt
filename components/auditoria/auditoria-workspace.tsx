"use client"

import * as React from "react"
import { cn } from "cn"
import { ClockCounterClockwise, SignIn } from "@phosphor-icons/react"
import type { PaginatedAuditoriaResult } from "@/features/auditoria/auditoria.schemas"
import { LOGIN_AUDIT_MOCK } from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button.variants"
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
import { AuditoriaTable } from "./auditoria-table"

interface AuditoriaWorkspaceProps {
  initialData?: PaginatedAuditoriaResult
}

type AuditoriaTab = "cambios" | "sesiones"

export function AuditoriaWorkspace({ initialData }: AuditoriaWorkspaceProps) {
  const [tab, setTab] = React.useState<AuditoriaTab>("cambios")
  const [filtroResultado, setFiltroResultado] = React.useState("todos")

  const eventosFiltrados =
    filtroResultado === "todos"
      ? LOGIN_AUDIT_MOCK
      : LOGIN_AUDIT_MOCK.filter((e) => e.resultado === filtroResultado)

  return (
    <div className="flex flex-col gap-5">
      <div
        role="tablist"
        aria-label="Secciones de auditoría"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "cambios"}
          onClick={() => setTab("cambios")}
          className={cn(
            buttonVariants({
              variant: tab === "cambios" ? "default" : "outline",
              size: "sm",
            })
          )}
        >
          <ClockCounterClockwise data-icon="inline-start" />
          Cambios en registros
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "sesiones"}
          onClick={() => setTab("sesiones")}
          className={cn(
            buttonVariants({
              variant: tab === "sesiones" ? "default" : "outline",
              size: "sm",
            })
          )}
        >
          <SignIn data-icon="inline-start" />
          Inicios de sesión
        </button>
      </div>

      {tab === "cambios" ? (
        <div role="tabpanel">
          <AuditoriaTable initialData={initialData} />
        </div>
      ) : (
        <div role="tabpanel">
          <Card className="w-full gap-0 overflow-hidden border border-border py-0 shadow-sm">
            <CardHeader className="border-b px-6 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle>Historial de inicios de sesión</CardTitle>
                <div className="w-full sm:w-52">
                  <NativeSelect
                    aria-label="Filtrar por resultado"
                    value={filtroResultado}
                    onChange={(e) => setFiltroResultado(e.target.value)}
                  >
                    <option value="todos">Todos los eventos</option>
                    <option value="Exitoso">Exitosos</option>
                    <option value="Fallido">Fallidos</option>
                  </NativeSelect>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <Table aria-label="Inicios de sesión registrados">
                <TableHeader>
                  <TableHead isRowHeader className="pl-6">
                    Fecha y hora
                  </TableHead>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>IP origen</TableHead>
                  <TableHead className="pr-6 text-right">Resultado</TableHead>
                </TableHeader>
                <TableBody>
                  {eventosFiltrados.map((evento) => (
                    <TableRow key={evento.id}>
                      <TableCell className="pl-6 font-mono text-xs text-muted-foreground">
                        {evento.fechaHora}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {evento.usuarioNombre}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {evento.correo}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{evento.rol}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {evento.metodo}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {evento.ipOrigen}
                      </TableCell>
                      <TableCell className="pr-6 text-right">
                        <Badge
                          variant={
                            evento.resultado === "Exitoso"
                              ? "secondary"
                              : "destructive"
                          }
                        >
                          {evento.resultado}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
