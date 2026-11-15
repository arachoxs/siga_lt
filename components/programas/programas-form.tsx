"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import {
  WarningCircle,
  Plus,
} from "@phosphor-icons/react"
import { createProgramaAction } from "@/features/programas/programas.actions"
import type { Database } from "@/lib/supabase/database.types"
import {
  validateProgramaField,
  validateProgramaFormClient,
} from "./programas-form.helpers"

type ProgramaRow = Database["public"]["Tables"]["programa_academico"]["Row"]

export interface ProgramasFormProps {
  onSuccess?: (programa: ProgramaRow) => void
}

export function ProgramasForm({ onSuccess }: ProgramasFormProps = {}) {
  const formRef = useRef<HTMLFormElement>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  const [formValues, setFormValues] = useState<Record<string, string>>({
    nombre: "",
    descripcion: "",
    edad_minima: "",
    edad_maxima: "",
    requisitos_adicionales: "",
  })

  function applyValidation(name: string, value: string, currentValues = formValues) {
    const error = validateProgramaField({
      name,
      value,
      currentValues,
    })

    setFieldErrors((prev) => {
      const next = { ...prev }
      if (error) {
        next[name] = error
      } else {
        delete next[name]
      }
      return next
    })
  }

  function handleFieldChange(name: string, value: string) {
    const newValues = { ...formValues, [name]: value }
    setFormValues(newValues)

    if (fieldErrors[name]) {
      applyValidation(name, value, newValues)
    }

    if (name === "edad_minima" && fieldErrors.edad_maxima) {
      applyValidation("edad_maxima", newValues.edad_maxima, newValues)
    } else if (name === "edad_maxima" && fieldErrors.edad_minima) {
      applyValidation("edad_minima", newValues.edad_minima, newValues)
    }
  }

  function handleFieldBlur(name: string, value: string) {
    applyValidation(name, value, formValues)

    if (name === "edad_minima" && formValues.edad_maxima) {
      applyValidation("edad_maxima", formValues.edad_maxima, formValues)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setServerError(null)

    const formData = new FormData(event.currentTarget)
    const { errors } = validateProgramaFormClient(formData)

    if (errors) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setIsPending(true)

    try {
      const response = await createProgramaAction(formData)

      if (!response.success) {
        setServerError(response.error)
        if (response.fieldErrors) {
          setFieldErrors(response.fieldErrors)
        }
      } else if (response.data) {
        const programaCreado = response.data as ProgramaRow
        toast.success("Programa formativo registrado exitosamente", {
          description: `Se registró "${programaCreado.nombre}" con éxito.`,
        })
        formRef.current?.reset()
        setFormValues({
          nombre: "",
          descripcion: "",
          edad_minima: "",
          edad_maxima: "",
          requisitos_adicionales: "",
        })
        setFieldErrors({})
        onSuccess?.(programaCreado)
      }
    } finally {
      setIsPending(false)
    }
  }

  const hasErrors = Object.keys(fieldErrors).length > 0

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive font-medium"
        >
          <WarningCircle className="size-5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="nombre">
          Nombre del programa <span className="text-destructive">*</span>
        </Label>
        <Input
          id="nombre"
          name="nombre"
          placeholder="Ej. Danza Folclórica"
          value={formValues.nombre}
          onChange={(e) => handleFieldChange("nombre", e.target.value)}
          onBlur={(e) => handleFieldBlur("nombre", e.target.value)}
          aria-invalid={!!fieldErrors.nombre}
          aria-describedby={fieldErrors.nombre ? "nombre-error" : undefined}
          required
        />
        {fieldErrors.nombre && (
          <p id="nombre-error" className="text-xs text-destructive">
            {fieldErrors.nombre[0]}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="descripcion">
          Descripción del programa <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="descripcion"
          name="descripcion"
          placeholder="Objetivos, contenidos formativos y metodología..."
          value={formValues.descripcion}
          onChange={(e) => handleFieldChange("descripcion", e.target.value)}
          onBlur={(e) => handleFieldBlur("descripcion", e.target.value)}
          aria-invalid={!!fieldErrors.descripcion}
          aria-describedby={fieldErrors.descripcion ? "descripcion-error" : undefined}
          required
          className="min-h-[70px]"
        />
        {fieldErrors.descripcion && (
          <p id="descripcion-error" className="text-xs text-destructive">
            {fieldErrors.descripcion[0]}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="edad_minima">Edad mínima (años)</Label>
          <Input
            id="edad_minima"
            name="edad_minima"
            type="number"
            min="1"
            max="120"
            placeholder="Opcional (Ej. 6)"
            value={formValues.edad_minima}
            onChange={(e) => handleFieldChange("edad_minima", e.target.value)}
            onBlur={(e) => handleFieldBlur("edad_minima", e.target.value)}
            aria-invalid={!!fieldErrors.edad_minima}
            aria-describedby={fieldErrors.edad_minima ? "edad_minima-error" : undefined}
          />
          {fieldErrors.edad_minima && (
            <p id="edad_minima-error" className="text-xs text-destructive">
              {fieldErrors.edad_minima[0]}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edad_maxima">Edad máxima (años)</Label>
          <Input
            id="edad_maxima"
            name="edad_maxima"
            type="number"
            min="1"
            max="120"
            placeholder="Opcional (Ej. 12)"
            value={formValues.edad_maxima}
            onChange={(e) => handleFieldChange("edad_maxima", e.target.value)}
            onBlur={(e) => handleFieldBlur("edad_maxima", e.target.value)}
            aria-invalid={!!fieldErrors.edad_maxima}
            aria-describedby={fieldErrors.edad_maxima ? "edad_maxima-error" : undefined}
          />
          {fieldErrors.edad_maxima && (
            <p id="edad_maxima-error" className="text-xs text-destructive">
              {fieldErrors.edad_maxima[0]}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="requisitos_adicionales">Requisitos adicionales</Label>
        <Textarea
          id="requisitos_adicionales"
          name="requisitos_adicionales"
          placeholder="Ropa cómoda, instrumento propio, materiales específicos (opcional)..."
          value={formValues.requisitos_adicionales}
          onChange={(e) => handleFieldChange("requisitos_adicionales", e.target.value)}
          onBlur={(e) => handleFieldBlur("requisitos_adicionales", e.target.value)}
          aria-invalid={!!fieldErrors.requisitos_adicionales}
          aria-describedby={fieldErrors.requisitos_adicionales ? "requisitos_adicionales-error" : undefined}
          className="min-h-[60px]"
        />
        {fieldErrors.requisitos_adicionales && (
          <p id="requisitos_adicionales-error" className="text-xs text-destructive">
            {fieldErrors.requisitos_adicionales[0]}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="submit"
          isDisabled={isPending || hasErrors}
          className="font-medium"
        >
          <Plus data-icon="inline-start" />
          {isPending ? "Guardando..." : "Registrar programa"}
        </Button>
      </div>
    </form>
  )
}
