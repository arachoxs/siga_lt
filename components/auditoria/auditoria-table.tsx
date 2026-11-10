"use client";

import { useState, useTransition, useEffect, useCallback } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listAuditoriaAction } from "@/features/auditoria/auditoria.actions";
import {
  PaginatedAuditoriaResult,
  RegistroAuditoria,
} from "@/features/auditoria/auditoria.schemas";
import {
  CaretLeft,
  CaretRight,
  ClockCounterClockwise,
  Eye,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { AuditoriaDetalleDialog } from "./auditoria-detalle-dialog";

interface AuditoriaTableProps {
  initialData?: PaginatedAuditoriaResult;
}

function formatearFechaColombia(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("es-CO", {
      timeZone: "America/Bogota",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function AuditoriaTable({ initialData }: AuditoriaTableProps) {
  const [pagina, setPagina] = useState(initialData?.pagina ?? 1);
  const [data, setData] = useState<PaginatedAuditoriaResult>(
    initialData ?? {
      items: [],
      total: 0,
      pagina: 1,
      limite: 10,
      totalPaginas: 0,
    }
  );
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [registroSeleccionado, setRegistroSeleccionado] =
    useState<RegistroAuditoria | null>(null);

  const cargarPagina = useCallback((nuevaPagina: number) => {
    startTransition(async () => {
      setErrorMessage(null);
      const res = await listAuditoriaAction({ pagina: nuevaPagina, limite: 10 });

      if (res.success && res.data) {
        setData(res.data);
        setPagina(nuevaPagina);
      } else if (!res.success) {
        const errorMsg =
          res.error ?? "No fue posible cargar el historial de auditoría.";
        setErrorMessage(errorMsg);
        toast.error("Error al consultar auditoría", {
          description: errorMsg,
          duration: 5000,
        });
      }
    });
  }, []);

  useEffect(() => {
    if (!initialData) {
      cargarPagina(1);
    }
  }, [initialData, cargarPagina]);

  const total = data.total;
  const totalPaginas = data.totalPaginas;
  const items = data.items;

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle>Historial de Trazabilidad y Cambios</CardTitle>
            </div>
            {total > 0 && (
              <span className="text-xs text-muted-foreground font-medium">
                Total: {total} {total === 1 ? "evento registrado" : "eventos registrados"}
              </span>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0 px-3!">
          {errorMessage && (
            <div className="p-6 text-center text-sm text-destructive">
              {errorMessage}
            </div>
          )}

          {!errorMessage && items.length === 0 && !isPending && (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="rounded-full bg-muted/50 p-3 mb-3 text-muted-foreground">
                <ClockCounterClockwise className="size-8" />
              </div>
              <h3 className="text-base font-medium text-foreground">
                No hay eventos de auditoría
              </h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                Aún no se han registrado eventos de creación o modificación de datos en el sistema.
              </p>
            </div>
          )}

          {!errorMessage && items.length > 0 && (
            <div className="overflow-x-auto">
              <Table aria-label="Tabla de bitácora de auditoría">
                <TableHeader>
                  <TableHead isRowHeader className="min-w-[180px]">
                    Fecha y Hora (Colombia)
                  </TableHead>
                  <TableHead className="min-w-[120px]">Operación</TableHead>
                  <TableHead className="min-w-[150px]">Tabla / Entidad</TableHead>
                  <TableHead className="min-w-[140px]">ID Registro</TableHead>
                  <TableHead className="min-w-[200px]">Autor</TableHead>
                  <TableHead className="min-w-[120px] text-right">Acciones</TableHead>
                </TableHeader>
                <TableBody>
                  {items.map((registro) => (
                    <TableRow key={registro.id_auditoria}>
                      <TableCell className="font-mono text-xs text-foreground">
                        {formatearFechaColombia(registro.fecha_creacion)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            registro.operacion === "INSERT"
                              ? "default"
                              : registro.operacion === "UPDATE"
                              ? "secondary"
                              : "destructive"
                          }>
                          {registro.operacion === "INSERT"
                            ? "Creación"
                            : registro.operacion === "UPDATE"
                            ? "Modificación"
                            : "Eliminación"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-xs">
                          {registro.tabla_afectada}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {registro.id_registro}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {registro.id_autor ? (
                          <span title={registro.id_autor}>
                            {registro.id_autor.slice(0, 8)}...{registro.id_autor.slice(-4)}
                          </span>
                        ) : (
                          <span className="italic text-muted-foreground/70">
                            Sistema / Sin sesión
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setRegistroSeleccionado(registro)}>
                          <Eye data-icon="inline-start" />
                          Ver detalle
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t pt-2!">
          <div className="text-xs text-muted-foreground">
            Página <span className="font-medium text-foreground">{pagina}</span>{" "}
            de{" "}
            <span className="font-medium text-foreground">{totalPaginas}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              isDisabled={pagina <= 1 || isPending}
              onClick={() => cargarPagina(pagina - 1)}>
              <CaretLeft data-icon="inline-start" />
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              isDisabled={pagina >= totalPaginas || isPending}
              onClick={() => cargarPagina(pagina + 1)}>
              Siguiente
              <CaretRight data-icon="inline-end" />
            </Button>
          </div>
        </CardFooter>
      </Card>

      <AuditoriaDetalleDialog
        registro={registroSeleccionado}
        isOpen={registroSeleccionado !== null}
        onClose={() => setRegistroSeleccionado(null)}
      />
    </>
  );
}
