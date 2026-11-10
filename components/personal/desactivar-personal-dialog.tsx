"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { desactivarPersonalAction } from "@/features/personal/personal.actions";
import { PersonalColaborador } from "@/features/personal/personal.schemas";
import { UserMinus, CircleNotch } from "@phosphor-icons/react";
import { toast } from "sonner";

interface DesactivarPersonalDialogProps {
  colaborador: PersonalColaborador | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (idUsuario: string) => void;
}

export function DesactivarPersonalDialog({
  colaborador,
  isOpen,
  onClose,
  onSuccess,
}: DesactivarPersonalDialogProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    if (isPending) return;
    setErrorMessage(null);
    onClose();
  };

  const handleConfirm = () => {
    if (!colaborador) return;

    startTransition(async () => {
      setErrorMessage(null);
      const res = await desactivarPersonalAction({
        idUsuario: colaborador.id_usuario,
      });

      if (res.success) {
        toast.success("Colaborador desactivado", {
          description: `La cuenta de ${nombreCompleto} ha sido desactivada exitosamente.`,
          duration: 4000,
        });
        onSuccess(colaborador.id_usuario);
        handleClose();
      } else {
        const errorMsg =
          res.error ?? "Ocurrió un error al desactivar la cuenta del colaborador.";
        setErrorMessage(errorMsg);
        toast.error("Error al desactivar", {
          description: errorMsg,
          duration: 5000,
        });
      }
    });
  };

  const nombreCompleto = colaborador
    ? `${colaborador.nombre} ${colaborador.apellidos}`.trim()
    : "";

  return (
    <Dialog
      isOpen={isOpen}
      isDismissable={!isPending}
      onOpenChange={(open) => {
        if (!open) {
          handleClose();
        }
      }}>
      <DialogHeader>
        <DialogTitle>Confirmar desactivación</DialogTitle>
        <DialogDescription>
          ¿Está seguro de que desea desactivar la cuenta del colaborador{" "}
          <span className="font-semibold text-foreground">
            {nombreCompleto}
          </span>
          ? Esta acción revocará su acceso al sistema de forma inmediata.
        </DialogDescription>
      </DialogHeader>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive font-medium">
          {errorMessage}
        </div>
      )}

      <DialogFooter>
        <Button
          variant="outline"
          isDisabled={isPending}
          onClick={handleClose}>
          Cancelar
        </Button>
        <Button
          variant="destructive"
          isDisabled={isPending}
          onClick={handleConfirm}>
          {isPending ? (
            <>
              <CircleNotch className="animate-spin" data-icon="inline-start" />
              Desactivando...
            </>
          ) : (
            <>
              <UserMinus data-icon="inline-start" />
              Desactivar cuenta
            </>
          )}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
