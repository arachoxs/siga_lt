"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { toast } from "sonner"
import {
  CheckCircle,
  WarningCircle,
  PlusCircle,
} from "@phosphor-icons/react"
import { createProgramaAction } from "@/features/programas/programas.actions"
import type { Database } from "@/lib/supabase/database.types"
import {
  validateProgramaField,
  validateProgramaFormClient,
  formatRequisitosEdad,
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
  const [successData, setSuccessData] = useState<ProgramaRow | null>(null)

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

  function handleResetForm() {
    setSuccessData(null)
    setServerError(null)
    setFieldErrors({})
    setFormValues({
      nombre: "",
      descripcion: "",
      edad_minima: "",
      edad_maxima: "",
      requisitos_adicionales: "",
    })
    formRef.current?.reset()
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
        setSuccessData(programaCreado)
        toast.success("Programa formativo registrado exitosamente", {
          description: `Se registró "${programaCreado.nombre}" con éxito.`,
        })
        onSuccess?.(programaCreado)
      }
    } finally {
      setIsPending(false)
    }
  }

  if (successData) {
    return (
      <Card className="w-full max-w-2xl border-primary/20 bg-card">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle className="size-8" />
          </div>
          <CardTitle className="text-xl">¡Programa registrado con éxito!</CardTitle>
          <CardDescription>
            Los datos del programa formativo han sido guardados en la oferta académica.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="rounded-2xl border bg-muted/30 p-4 flex flex-col gap-3">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Nombre del programa
              </span>
              <p className="text-base font-medium text-foreground">{successData.nombre}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Descripción
              </span>
              <p className="text-sm text-foreground whitespace-pre-wrap">{successData.descripcion}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Requisitos de edad
              </span>
              <p className="text-sm font-medium text-foreground">
                {formatRequisitosEdad(successData.edad_minima, successData.edad_maxima)}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Requisitos adicionales
              </span>
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {successData.requisitos_adicionales || "Ninguno"}
              </p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-3">
          <Button onClick={handleResetForm} className="gap-2">
            <PlusCircle data-icon="inline-start" />
            Registrar otro programa
          </Button>
        </CardFooter>
      </Card>
    )
  }

  const hasErrors = Object.keys(fieldErrors).length > 0

  return (
    <Card className="w-full max-w-2xl bg-card">
      <CardHeader>
        <CardTitle className="text-xl font-bold">Registrar Programa Formativo</CardTitle>
        <CardDescription>
          Configure un nuevo programa para la oferta académica institucional con sus requisitos de ingreso.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-6"
        >
          {serverError && (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <WarningCircle className="size-5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <FieldGroup>
            {/* Campo: Nombre */}
            <Field data-invalid={!!fieldErrors.nombre}>
              <FieldLabel htmlFor="nombre">
                Nombre del programa <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="nombre"
                name="nombre"
                placeholder="Ej. Iniciación a la Danza Folclórica"
                value={formValues.nombre}
                onChange={(e) => handleFieldChange("nombre", e.target.value)}
                onBlur={(e) => handleFieldBlur("nombre", e.target.value)}
                aria-invalid={!!fieldErrors.nombre}
                aria-describedby={fieldErrors.nombre ? "nombre-error" : undefined}
                required
              />
              <FieldError id="nombre-error" errors={fieldErrors.nombre?.map((m) => ({ message: m }))} />
            </Field>

            {/* Campo: Descripción */}
            <Field data-invalid={!!fieldErrors.descripcion}>
              <FieldLabel htmlFor="descripcion">
                Descripción del programa <span className="text-destructive">*</span>
              </FieldLabel>
              <Textarea
                id="descripcion"
                name="descripcion"
                placeholder="Describa los objetivos, contenidos formativos y metodología..."
                value={formValues.descripcion}
                onChange={(e) => handleFieldChange("descripcion", e.target.value)}
                onBlur={(e) => handleFieldBlur("descripcion", e.target.value)}
                aria-invalid={!!fieldErrors.descripcion}
                aria-describedby={fieldErrors.descripcion ? "descripcion-error" : undefined}
                required
              />
              <FieldError id="descripcion-error" errors={fieldErrors.descripcion?.map((m) => ({ message: m }))} />
            </Field>

            {/* Sección: Requisitos de Edad */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={!!fieldErrors.edad_minima}>
                <FieldLabel htmlFor="edad_minima">Edad mínima (años)</FieldLabel>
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
                <FieldError id="edad_minima-error" errors={fieldErrors.edad_minima?.map((m) => ({ message: m }))} />
              </Field>

              <Field data-invalid={!!fieldErrors.edad_maxima}>
                <FieldLabel htmlFor="edad_maxima">Edad máxima (años)</FieldLabel>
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
                <FieldError id="edad_maxima-error" errors={fieldErrors.edad_maxima?.map((m) => ({ message: m }))} />
              </Field>
            </div>
            <FieldDescription>
              Deje las edades en blanco si el programa está abierto a todo público sin restricciones de edad.
            </FieldDescription>

            {/* Campo: Requisitos Adicionales */}
            <Field data-invalid={!!fieldErrors.requisitos_adicionales}>
              <FieldLabel htmlFor="requisitos_adicionales">Requisitos adicionales</FieldLabel>
              <Textarea
                id="requisitos_adicionales"
                name="requisitos_adicionales"
                placeholder="Ej. Ropa cómoda, instrumento propio, materiales específicos (opcional)..."
                value={formValues.requisitos_adicionales}
                onChange={(e) => handleFieldChange("requisitos_adicionales", e.target.value)}
                onBlur={(e) => handleFieldBlur("requisitos_adicionales", e.target.value)}
                aria-invalid={!!fieldErrors.requisitos_adicionales}
                aria-describedby={fieldErrors.requisitos_adicionales ? "requisitos_adicionales-error" : undefined}
              />
              <FieldError id="requisitos_adicionales-error" errors={fieldErrors.requisitos_adicionales?.map((m) => ({ message: m }))} />
            </Field>
          </FieldGroup>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="submit"
              isDisabled={isPending || hasErrors}
              className="gap-2"
            >
              <PlusCircle data-icon="inline-start" />
              {isPending ? "Guardando..." : "Registrar programa"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
