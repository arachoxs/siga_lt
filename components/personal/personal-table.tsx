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
import { listPersonalAction } from "@/features/personal/personal.actions";
import {
  PaginatedPersonalResult,
  PersonalColaborador,
} from "@/features/personal/personal.schemas";
import { CaretLeft, CaretRight, Users, UserMinus } from "@phosphor-icons/react";
import { DesactivarPersonalDialog } from "./desactivar-personal-dialog";

interface PersonalTableProps {
  initialData?: PaginatedPersonalResult;
}

export function PersonalTable({ initialData }: PersonalTableProps) {
  const [pagina, setPagina] = useState(initialData?.pagina ?? 1);
  const [data, setData] = useState<PaginatedPersonalResult>(
    initialData ?? {
      items: [],
      total: 0,
      pagina: 1,
      limite: 10,
      totalPaginas: 0,
    },
  );
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [colaboradorADesactivar, setColaboradorADesactivar] =
    useState<PersonalColaborador | null>(null);

  const handleColaboradorDesactivado = (idUsuario: string) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id_usuario === idUsuario ? { ...item, activo: false } : item,
      ),
    }));
  };

  const cargarPagina = useCallback((nuevaPagina: number) => {
    startTransition(async () => {
      setErrorMessage(null);
      const res = await listPersonalAction({ pagina: nuevaPagina, limite: 10 });
      if (res.success && res.data) {
        setData(res.data);
        setPagina(nuevaPagina);
      } else if (!res.success) {
        setErrorMessage(
          res.error ?? "No fue posible cargar el listado de personal.",
        );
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
              <CardTitle>Colaboradores Registrados</CardTitle>
            </div>
            {total > 0 && (
              <span className="text-xs text-muted-foreground font-medium">
                Total: {total} {total === 1 ? "colaborador" : "colaboradores"}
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
                <Users className="size-8" />
              </div>
              <h3 className="text-base font-medium text-foreground">
                No hay personal registrado
              </h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                Actualmente no existen colaboradores administrativos ni
                educadores registrados en el centro cultural.
              </p>
            </div>
          )}

          {!errorMessage && items.length > 0 && (
            <div className="overflow-x-auto">
              <Table aria-label="Tabla de colaboradores del centro cultural">
                <TableHeader>
                  <TableHead isRowHeader className="min-w-[220px]">
                    Colaborador
                  </TableHead>
                  <TableHead className="min-w-[160px]">Documento</TableHead>
                  <TableHead className="min-w-[240px]">
                    Correo institucional
                  </TableHead>
                  <TableHead className="min-w-[140px]">Rol</TableHead>
                  <TableHead className="min-w-[120px] text-right">
                    Estado
                  </TableHead>
                  <TableHead className="min-w-[140px] text-right">
                    Acciones
                  </TableHead>
                </TableHeader>
                <TableBody>
                  {items.map((colaborador) => {
                    const nombreCompleto =
                      `${colaborador.nombre} ${colaborador.apellidos}`.trim();
                    return (
                      <TableRow key={colaborador.id_usuario}>
                        <TableCell className="font-medium text-foreground">
                          {nombreCompleto}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-xs text-muted-foreground mr-1.5">
                            {colaborador.tipo_documento}
                          </span>
                          <span className="font-mono text-sm">
                            {colaborador.numero_documento}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {colaborador.email}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              colaborador.rol === "ADMINISTRATIVO"
                                ? "secondary"
                                : "outline"
                            }>
                            {colaborador.rol === "ADMINISTRATIVO"
                              ? "Administrativo"
                              : "Educador"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant={
                              colaborador.activo ? "default" : "destructive"
                            }>
                            {colaborador.activo ? "Activo" : "Inactivo"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            isDisabled={!colaborador.activo}
                            onClick={() =>
                              setColaboradorADesactivar(colaborador)
                            }>
                            Desactivar
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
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

      <DesactivarPersonalDialog
        colaborador={colaboradorADesactivar}
        isOpen={colaboradorADesactivar !== null}
        onClose={() => setColaboradorADesactivar(null)}
        onSuccess={handleColaboradorDesactivado}
      />
    </>
  );
}
