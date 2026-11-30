"use client"

import * as React from "react"
import { toast } from "sonner"
import {
  EDUCADORES_DIRECTORIO_MOCK,
  PROGRAMAS_CATALOGO_MOCK,
  type GrupoMock,
} from "@/lib/mocks/siga-mock-data"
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
import { NativeSelect } from "@/components/ui/native-select"

interface NuevoGrupoDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onCrearGrupo: (grupo: GrupoMock) => void
}

export function NuevoGrupoDialog({
  isOpen,
  onOpenChange,
  onCrearGrupo,
}: NuevoGrupoDialogProps) {
  const [codigo, setCodigo] = React.useState("")
  const [nombre, setNombre] = React.useState("")
  const [programaId, setProgramaId] = React.useState<string>(
    PROGRAMAS_CATALOGO_MOCK[0].id
  )
  const [salon, setSalon] = React.useState("")
  const [horario, setHorario] = React.useState("")
  const [cupoMaximo, setCupoMaximo] = React.useState("20")
  const [educadorId, setEducadorId] = React.useState<string>(
    EDUCADORES_DIRECTORIO_MOCK[0].id
  )

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!codigo.trim() || !nombre.trim() || !salon.trim() || !horario.trim()) {
      return
    }
    const programa =
      PROGRAMAS_CATALOGO_MOCK.find((p) => p.id === programaId) ??
      PROGRAMAS_CATALOGO_MOCK[0]
    const educador =
      EDUCADORES_DIRECTORIO_MOCK.find((ed) => ed.id === educadorId) ??
      EDUCADORES_DIRECTORIO_MOCK[0]

    onCrearGrupo({
      id: `grp-${Date.now()}`,
      codigo: codigo.trim().toUpperCase(),
      programaId: programa.id,
      programaNombre: programa.nombre,
      nombre: nombre.trim(),
      salon: salon.trim(),
      horario: horario.trim(),
      cupoMaximo: Math.max(1, Number(cupoMaximo) || 20),
      matriculados: 0,
      educadorId: educador.id,
      educadorNombre: educador.nombreCompleto,
      periodo: "2026-2",
      activo: true,
    })

    setCodigo("")
    setNombre("")
    setSalon("")
    setHorario("")
    setCupoMaximo("20")
    onOpenChange(false)
    toast.success("Grupo registrado correctamente")
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Registrar nuevo grupo</DialogTitle>
        <DialogDescription>
          Define salón, horario, cupo máximo y educador inicial.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FieldGroup className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="grupo-codigo">Código del grupo</FieldLabel>
            <Input
              id="grupo-codigo"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Ej. CO-2026-B"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="grupo-cupo">Cupo máximo</FieldLabel>
            <Input
              id="grupo-cupo"
              type="number"
              min={1}
              value={cupoMaximo}
              onChange={(e) => setCupoMaximo(e.target.value)}
            />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="grupo-nombre">Nombre del grupo</FieldLabel>
            <Input
              id="grupo-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Coro Juvenil Vespertino"
            />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="grupo-programa">Programa</FieldLabel>
            <NativeSelect
              id="grupo-programa"
              value={programaId}
              onChange={(e) => setProgramaId(e.target.value)}
            >
              {PROGRAMAS_CATALOGO_MOCK.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="grupo-salon">Salón</FieldLabel>
            <Input
              id="grupo-salon"
              value={salon}
              onChange={(e) => setSalon(e.target.value)}
              placeholder="Sala Coral 306"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="grupo-horario">Horario</FieldLabel>
            <Input
              id="grupo-horario"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              placeholder="Martes · 5:00 p. m."
            />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="grupo-educador">Educador asignado</FieldLabel>
            <NativeSelect
              id="grupo-educador"
              value={educadorId}
              onChange={(e) => setEducadorId(e.target.value)}
            >
              {EDUCADORES_DIRECTORIO_MOCK.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.nombreCompleto}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </FieldGroup>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onPress={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button type="submit">Guardar grupo</Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}

interface AsignarEducadorDialogProps {
  grupo: GrupoMock | null
  onClose: () => void
  onAsignar: (grupoId: string, educadorId: string) => void
}

export function AsignarEducadorDialog({
  grupo,
  onClose,
  onAsignar,
}: AsignarEducadorDialogProps) {
  const [educadorId, setEducadorId] = React.useState<string>(
    grupo?.educadorId ?? EDUCADORES_DIRECTORIO_MOCK[0].id
  )

  return (
    <Dialog
      key={grupo?.id ?? "closed"}
      isOpen={grupo !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogHeader>
        <DialogTitle>Asignar educador · {grupo?.codigo ?? ""}</DialogTitle>
        <DialogDescription>
          Selecciona el educador encargado de dirigir {grupo?.nombre ?? ""}.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="asignar-educador-select">
            Educador responsable
          </FieldLabel>
          <NativeSelect
            id="asignar-educador-select"
            value={educadorId}
            onChange={(e) => setEducadorId(e.target.value)}
          >
            {EDUCADORES_DIRECTORIO_MOCK.map((ed) => (
              <option key={ed.id} value={ed.id}>
                {ed.nombreCompleto} ({ed.especialidad})
              </option>
            ))}
          </NativeSelect>
        </Field>

        <DialogFooter>
          <Button type="button" variant="outline" onPress={onClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            onPress={() => {
              if (!grupo) return
              onAsignar(grupo.id, educadorId)
              onClose()
              toast.success("Educador asignado al grupo")
            }}
          >
            Confirmar asignación
          </Button>
        </DialogFooter>
      </div>
    </Dialog>
  )
}
