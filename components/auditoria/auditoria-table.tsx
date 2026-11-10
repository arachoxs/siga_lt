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
  Flask,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { AuditoriaDetalleDialog } from "./auditoria-detalle-dialog";

// Datos artificiales representativos para pruebas de visualización y verificación manual
const DATOS_AUDITORIA_MOCK: RegistroAuditoria[] = [
  {
    id_auditoria: 101,
    tabla_afectada: "usuario",
    operacion: "UPDATE",
    id_registro: "b3c4d5e6-7890-4abc-def1-234567890abc",
    id_autor: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    fecha_creacion: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // Hace 5 minutos
    datos_previos: {
      id_usuario: "b3c4d5e6-7890-4abc-def1-234567890abc",
      nombre: "Carlos",
      apellidos: "Gómez",
      email: "carlos.gomez@lucytejada.edu.co",
      activo: true,
      genero: "MASCULINO",
      ciudad_origen: "Pereira",
    },
    datos_nuevos: {
      id_usuario: "b3c4d5e6-7890-4abc-def1-234567890abc",
      nombre: "Carlos Alberto",
      apellidos: "Gómez Salazar",
      email: "carlos.gomez@lucytejada.edu.co",
      activo: false,
      genero: "MASCULINO",
      ciudad_origen: "Pereira",
    },
  },
  {
    id_auditoria: 102,
    tabla_afectada: "usuario",
    operacion: "INSERT",
    id_registro: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    id_autor: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    fecha_creacion: new Date(Date.now() - 35 * 60 * 1000).toISOString(), // Hace 35 minutos
    datos_previos: null,
    datos_nuevos: {
      id_usuario: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      nombre_de_usuario: "ana.mendoza",
      nombre: "Ana María",
      apellidos: "Mendoza Ríos",
      tipo_documento: "CC",
      numero_documento: "1088123456",
      genero: "FEMENINO",
      pais_origen: "Colombia",
      ciudad_origen: "Dosquebradas",
      activo: true,
    },
  },
  {
    id_auditoria: 103,
    tabla_afectada: "programa_academico",
    operacion: "UPDATE",
    id_registro: "3",
    id_autor: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    fecha_creacion: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), // Hace 2 horas
    datos_previos: {
      id_programa: 3,
      nombre: "Técnico en Artes Plásticas",
      descripcion: "Formación inicial en dibujo y pintura tradicional.",
      cupos_maximos: 20,
    },
    datos_nuevos: {
      id_programa: 3,
      nombre: "Técnico Laboral en Artes Plásticas y Visuales",
      descripcion: "Formación integral en dibujo, escultura contemporánea y medios digitales.",
      cupos_maximos: 35,
    },
  },
  {
    id_auditoria: 104,
    tabla_afectada: "matricula",
    operacion: "DELETE",
    id_registro: "18:4",
    id_autor: null, // Generado por acción automática del sistema
    fecha_creacion: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), // Hace 1 día
    datos_previos: {
      id_matricula: 18,
      id_grupo: 4,
      id_estudiante: "e7f8a9b0-1c2d-3e4f-5a6b-7c8d9e0f1a2b",
      fecha_inscripcion: "2026-02-15",
      motivo_retiro: "Cambio de jornada académica",
    },
    datos_nuevos: null,
  },
];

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
      items: DATOS_AUDITORIA_MOCK,
      total: DATOS_AUDITORIA_MOCK.length,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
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
        // Si la base de datos ya tiene registros reales, los usamos; si está vacía, mostramos los mocks para pruebas
        if (res.data.items.length > 0) {
          setData(res.data);
          setPagina(nuevaPagina);
        } else {
          setData({
            items: DATOS_AUDITORIA_MOCK,
            total: DATOS_AUDITORIA_MOCK.length,
            pagina: 1,
            limite: 10,
            totalPaginas: 1,
          });
        }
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
            <div className="flex items-center gap-2">
              <CardTitle>Historial de Trazabilidad y Cambios</CardTitle>
              <Badge variant="outline" className="gap-1 text-xs font-normal border-dashed">
                <Flask className="size-3 text-primary" />
                Modo Pruebas Activo
              </Badge>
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
