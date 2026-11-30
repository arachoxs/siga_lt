"use client"

import * as React from "react"
import { Plus } from "@phosphor-icons/react"
import type { Database } from "@/lib/supabase/database.types"
import type { ProgramaCatalogoMock } from "@/lib/mocks/siga-mock-data"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ProgramasForm } from "./programas-form"
import { ProgramasTable } from "./programas-table"

type ProgramaRow = Database["public"]["Tables"]["programa_academico"]["Row"]

export function ProgramasWorkspace() {
  const [modalOpen, setModalOpen] = React.useState(false)
  const [nuevosProgramas, setNuevosProgramas] = React.useState<
    ProgramaCatalogoMock[]
  >([])

  function handleCreated(programa: ProgramaRow) {
    setNuevosProgramas((prev) => [
      {
        id: String(programa.id_programa),
        nombre: programa.nombre,
        descripcion: programa.descripcion ?? "",
        edadMinima: programa.edad_minima ?? 6,
        edadMaxima: programa.edad_maxima ?? 99,
        requisitosAdicionales: programa.requisitos_adicionales ?? "",
        cupoTotal: 30,
        cuposDisponibles: 30,
        activo: true,
      },
      ...prev,
    ])
    setModalOpen(false)
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Gestión de Programas Formativos
          </h1>
        </div>

        <DialogTrigger isOpen={modalOpen} onOpenChange={setModalOpen}>
          <Button className="font-medium">
            <Plus data-icon="inline-start" />
            Añadir programa
          </Button>
          <Dialog className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                Registrar programa formativo
              </DialogTitle>
            </DialogHeader>
            <ProgramasForm onSuccess={handleCreated} />
          </Dialog>
        </DialogTrigger>
      </div>

      <ProgramasTable extraProgramas={nuevosProgramas} />
    </div>
  )
}
