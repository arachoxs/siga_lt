"use client";

import { useState, useTransition, useEffect, useCallback, useRef } from "react";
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
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TablePaginationFooter } from "@/components/ui/table-pagination-footer";
import { listPersonalAction } from "@/features/personal/personal.actions";
import {
  PaginatedPersonalResult,
  PersonalColaborador,
} from "@/features/personal/personal.schemas";
import { Users, UserMinus, UserPlus } from "@phosphor-icons/react";
import { DesactivarPersonalDialog } from "./desactivar-personal-dialog";
import { ReactivarPersonalDialog } from "./reactivar-personal-dialog";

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
  const [colaboradorAReactivar, setColaboradorAReactivar] =
    useState<PersonalColaborador | null>(null);

  const handleColaboradorDesactivado = (idUsuario: string) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id_usuario === idUsuario ? { ...item, activo: false } : item,
      ),
    }));
  };

  const handleColaboradorReactivado = (idUsuario: string) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id_usuario === idUsuario ? { ...item, activo: true } : item,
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

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!initialData && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      cargarPagina(1);
    }
  }, [initialData, cargarPagina]);

  const total = data.total;
  const totalPaginas = data.totalPaginas;
  const items = data.items;

  return (
    <>
      <Card className="w-full overflow-hidden gap-0 py-0 shadow-sm border border-border">
        <CardHeader className="py-4 px-6 border-b">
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

        <CardContent className="p-0">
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
            <Table
              aria-label="Tabla de colaboradores del centro cultural"
              className="min-w-[680px]">
              <TableHeader>
                <TableHead isRowHeader className="w-[26%] pl-6">
                  Colaborador
                </TableHead>
                <TableHead className="w-[16%]">Documento</TableHead>
                <TableHead className="w-[26%]">Correo electrónico</TableHead>
                <TableHead className="w-[14%]">Rol</TableHead>
                <TableHead className="w-[10%] text-left">Estado</TableHead>
                <TableHead className="w-[8%] pr-6 text-right">
                  Acciones
                </TableHead>
              </TableHeader>
              <TableBody>
                {items.map((colaborador) => {
                  const nombreCompleto =
                    `${colaborador.nombre} ${colaborador.apellidos}`.trim();
                  return (
                    <TableRow key={colaborador.id_usuario}>
                      <TableCell className="pl-6 font-medium text-foreground">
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
                      <TableCell className="text-left">
                        <Badge
                          variant={
                            colaborador.activo ? "default" : "destructive"
                          }>
                          {colaborador.activo ? "Activo" : "Inactivo"}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-6 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="xs"
                            isDisabled={!colaborador.activo}
                            className="text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                            onClick={() =>
                              setColaboradorADesactivar(colaborador)
                            }>
                            <UserMinus data-icon="inline-start" />
                            Desactivar
                          </Button>
                          {!colaborador.activo ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              onPress={() => setColaboradorAReactivar(colaborador)}
                            >
                              <UserPlus data-icon="inline-start" />
                              Reactivar
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>

        {total > 0 && (
          <TablePaginationFooter
            pagina={pagina}
            totalPaginas={totalPaginas}
            isPending={isPending}
            onPaginaChange={cargarPagina}
          />
        )}
      </Card>

      <DesactivarPersonalDialog
        colaborador={colaboradorADesactivar}
        isOpen={colaboradorADesactivar !== null}
        onClose={() => setColaboradorADesactivar(null)}
        onSuccess={handleColaboradorDesactivado}
      />

      <ReactivarPersonalDialog
        colaborador={colaboradorAReactivar}
        isOpen={colaboradorAReactivar !== null}
        onClose={() => setColaboradorAReactivar(null)}
        onSuccess={handleColaboradorReactivado}
      />
    </>
  );
}
