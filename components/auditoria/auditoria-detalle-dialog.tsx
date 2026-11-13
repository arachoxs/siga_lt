"use client";

import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RegistroAuditoria } from "@/features/auditoria/auditoria.schemas";
import { Code, MinusCircle, PlusCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

interface AuditoriaDetalleDialogProps {
  registro: RegistroAuditoria | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AuditoriaDetalleDialog({
  registro,
  isOpen,
  onClose,
}: AuditoriaDetalleDialogProps) {
  if (!registro) return null;

  const hayDatosPrevios =
    registro.datos_previos !== null && registro.datos_previos !== undefined;
  const hayDatosNuevos =
    registro.datos_nuevos !== null && registro.datos_nuevos !== undefined;

  const jsonPrevio = hayDatosPrevios
    ? JSON.stringify(registro.datos_previos, null, 2)
    : null;

  const jsonNuevo = hayDatosNuevos
    ? JSON.stringify(registro.datos_nuevos, null, 2)
    : null;

  const ambosExisten = hayDatosPrevios && hayDatosNuevos;

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      className={cn(
        "max-h-[90vh] overflow-y-auto",
        ambosExisten ? "sm:max-w-4xl" : "sm:max-w-2xl"
      )}>
      <DialogHeader>
        <div className="flex items-center gap-2 pr-8">
          <Code className="size-5 text-primary shrink-0" />
          <DialogTitle className="text-xl font-bold">
            {ambosExisten
              ? "Modificación de registro"
              : hayDatosNuevos
              ? "Creación de registro"
              : "Eliminación de registro"}
          </DialogTitle>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded font-medium text-foreground">
            {registro.tabla_afectada}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            ID: {registro.id_registro}
          </span>
        </div>
        <DialogDescription className="sr-only">
          Detalle del evento de auditoría en formato JSON
        </DialogDescription>
      </DialogHeader>

      <div
        className={cn(
          "grid gap-4 items-stretch",
          ambosExisten ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
        )}>
        {hayDatosPrevios && (
          <div className="flex flex-col rounded-2xl border border-border bg-card p-3 sm:p-4 min-w-0 overflow-hidden h-full">
            <div className="flex flex-col min-[350px]:flex-row min-[350px]:items-center min-[350px]:justify-between gap-1.5 pb-2.5 border-b border-border">
              <div className="flex items-center gap-1.5 font-medium text-xs sm:text-sm text-muted-foreground shrink-0">
                <MinusCircle className="size-4 shrink-0" />
                <span>Estado previo</span>
              </div>
              <Badge variant="outline" className="w-fit font-mono text-[10px] shrink-0 font-normal">
                datos_previos
              </Badge>
            </div>

            <pre className="mt-2.5 flex-1 overflow-x-auto rounded-xl bg-muted/60 p-3.5 font-mono text-xs text-foreground leading-relaxed border border-border/50 select-text">
              <code>{jsonPrevio}</code>
            </pre>
          </div>
        )}

        {hayDatosNuevos && (
          <div className="flex flex-col rounded-2xl border border-border bg-card p-3 sm:p-4 min-w-0 overflow-hidden h-full">
            <div className="flex flex-col min-[350px]:flex-row min-[350px]:items-center min-[350px]:justify-between gap-1.5 sm:gap-2 pb-2.5 border-b border-border">
              <div className="flex items-center gap-1.5 font-medium text-xs sm:text-sm text-foreground shrink-0">
                <PlusCircle className="size-4 text-primary shrink-0" />
                <span>Estado resultante</span>
              </div>
              <Badge variant="outline" className="w-fit font-mono text-[10px] shrink-0 font-normal">
                datos_nuevos
              </Badge>
            </div>

            <pre className="mt-2.5 flex-1 overflow-x-auto rounded-xl bg-muted/60 p-3.5 font-mono text-xs text-foreground leading-relaxed border border-border/50 select-text">
              <code>{jsonNuevo}</code>
            </pre>
          </div>
        )}
      </div>

      <DialogFooter>
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={onClose}>
          Cerrar
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
