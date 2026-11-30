"use client"

import * as React from "react"
import { toast } from "sonner"
import { Plus } from "@phosphor-icons/react"
import type {
  IndicadorMock,
  ProgramaCatalogoMock,
} from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

interface IndicadoresDialogProps {
  programa: ProgramaCatalogoMock | null
  indicadores: IndicadorMock[]
  onClose: () => void
  onToggleIndicador: (indicadorId: string) => void
  onAddIndicador: (programaId: string, nombre: string, descripcion: string) => void
}

export function IndicadoresDialog({
  programa,
  indicadores,
  onClose,
  onToggleIndicador,
  onAddIndicador,
}: IndicadoresDialogProps) {
  const [nombre, setNombre] = React.useState("")
  const [descripcion, setDescripcion] = React.useState("")

  function handleAgregar(e: React.FormEvent) {
    e.preventDefault()
    if (!programa || !nombre.trim()) return

    onAddIndicador(programa.id, nombre.trim(), descripcion.trim())
    setNombre("")
    setDescripcion("")
    toast.success("Indicador cualitativo agregado")
  }

  return (
    <Dialog
      isOpen={programa !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      className="sm:max-w-xl"
    >
      <DialogHeader>
        <DialogTitle>Indicadores · {programa?.nombre ?? ""}</DialogTitle>
        <DialogDescription>
          Criterios cualitativos de evaluación en escala Bajo, Básico, Alto y Superior.
        </DialogDescription>
      </DialogHeader>

      <div className="flex max-h-60 flex-col gap-2 overflow-y-auto pr-1">
        {indicadores.length === 0 ? (
          <p className="rounded-2xl border bg-muted/30 p-4 text-center text-xs text-muted-foreground">
            Este programa aún no tiene indicadores configurados.
          </p>
        ) : (
          indicadores.map((indicador) => (
            <div
              key={indicador.id}
              className="flex items-start justify-between gap-3 rounded-2xl border p-3"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{indicador.nombre}</span>
                {indicador.descripcion ? (
                  <span className="text-xs text-muted-foreground">
                    {indicador.descripcion}
                  </span>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge variant={indicador.activo ? "secondary" : "outline"}>
                  {indicador.activo ? "Activo" : "Inactivo"}
                </Badge>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onPress={() => onToggleIndicador(indicador.id)}
                >
                  {indicador.activo ? "Pausar" : "Activar"}
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAgregar} className="flex flex-col gap-3 border-t pt-4">
        <FieldGroup className="grid grid-cols-1 gap-3">
          <Field>
            <FieldLabel htmlFor="indicador-nombre">Nombre del indicador</FieldLabel>
            <Input
              id="indicador-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Lectura visual y boceto al natural"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="indicador-descripcion">
              Descripción del indicador
            </FieldLabel>
            <Input
              id="indicador-descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Criterio observable en clase"
            />
          </Field>
        </FieldGroup>

        <DialogFooter>
          <Button type="button" variant="outline" onPress={onClose}>
            Cerrar
          </Button>
          <Button type="submit" isDisabled={!nombre.trim()}>
            <Plus data-icon="inline-start" />
            Agregar indicador
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
