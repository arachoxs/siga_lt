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
        <div className="flex items-center gap-2">
          <Code className="size-5 text-primary" />
          <DialogTitle>
            {ambosExisten
              ? "Comparación de Datos JSON (Antes vs. Después)"
              : hayDatosNuevos
              ? "Datos Resultantes JSON (Creación)"
              : "Datos Previos JSON (Eliminación)"}
          </DialogTitle>
        </div>
        <DialogDescription>
          Inspección de la entidad{" "}
          <span className="font-semibold text-foreground font-mono">
            {registro.tabla_afectada}
          </span>{" "}
          (ID: <span className="font-mono text-xs">{registro.id_registro}</span>).
        </DialogDescription>
      </DialogHeader>

      <div
        className={cn(
          "my-2",
          ambosExisten ? "grid grid-cols-1 md:grid-cols-2 gap-4" : "flex flex-col gap-4"
        )}>
        {/* Mostrar ÚNICAMENTE el Estado Previo si existe */}
        {hayDatosPrevios && (
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-1.5 font-semibold text-sm">
                <MinusCircle className="size-4 text-amber-500" />
                <span>Estado Previo (Antes)</span>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                datos_previos
              </Badge>
            </div>

            <pre className="mt-1 flex-1 overflow-x-auto rounded-xl bg-muted/70 p-3.5 font-mono text-xs text-foreground leading-relaxed border border-border/50">
              <code>{jsonPrevio}</code>
            </pre>
          </div>
        )}

        {/* Mostrar ÚNICAMENTE el Estado Resultante si existe */}
        {hayDatosNuevos && (
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-1.5 font-semibold text-sm">
                <PlusCircle className="size-4 text-emerald-500" />
                <span>Estado Resultante (Después)</span>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                datos_nuevos
              </Badge>
            </div>

            <pre className="mt-1 flex-1 overflow-x-auto rounded-xl bg-muted/70 p-3.5 font-mono text-xs text-foreground leading-relaxed border border-border/50">
              <code>{jsonNuevo}</code>
            </pre>
          </div>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cerrar
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
