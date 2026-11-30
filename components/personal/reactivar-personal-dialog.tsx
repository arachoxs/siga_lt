"use client"

import { toast } from "sonner"
import type { PersonalColaborador } from "@/features/personal/personal.schemas"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface ReactivarPersonalDialogProps {
  colaborador: PersonalColaborador | null
  isOpen: boolean
  onClose: () => void
  onSuccess: (idUsuario: string) => void
}

export function ReactivarPersonalDialog({
  colaborador,
  isOpen,
  onClose,
  onSuccess,
}: ReactivarPersonalDialogProps) {
  function handleConfirm() {
    if (!colaborador) return
    onSuccess(colaborador.id_usuario)
    onClose()
    toast.success(`Colaborador ${colaborador.nombre} reactivado`)
  }

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogHeader>
        <DialogTitle>Confirmar reactivación</DialogTitle>
        <DialogDescription>
          ¿Deseas habilitar nuevamente el acceso de{" "}
          <strong>
            {colaborador
              ? `${colaborador.nombre} ${colaborador.apellidos}`.trim()
              : ""}
          </strong>{" "}
          al sistema SIGA-LT?
        </DialogDescription>
      </DialogHeader>

      <DialogFooter>
        <Button type="button" variant="outline" onPress={onClose}>
          Cancelar
        </Button>
        <Button type="button" onPress={handleConfirm}>
          Reactivar colaborador
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
