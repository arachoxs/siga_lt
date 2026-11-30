"use client"

import { DEPARTAMENTOS_COLOMBIA } from "@/lib/schemas/geografia.schemas"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"

export interface MatriculaDatosState {
  tipoDocumento: string
  numeroDocumento: string
  nombres: string
  apellidos: string
  correo: string
  telefono: string
  fechaNacimiento: string
  genero: string
  departamento: string
  ciudad: string
  barrio: string
  direccion: string
}

interface MatriculaDatosEstudianteCardProps {
  form: MatriculaDatosState
  edadCalculada: number | null
  onFieldChange: <K extends keyof MatriculaDatosState>(
    key: K,
    value: MatriculaDatosState[K]
  ) => void
  onDepartamentoChange: (departamento: string) => void
}

export function MatriculaDatosEstudianteCard({
  form,
  edadCalculada,
  onFieldChange,
  onDepartamentoChange,
}: MatriculaDatosEstudianteCardProps) {
  const ciudadesDepartamento =
    DEPARTAMENTOS_COLOMBIA.find((d) => d.departamento === form.departamento)
      ?.ciudades ?? ["Pereira"]

  return (
    <Card>
      <CardHeader>
        <CardTitle>1. Datos del estudiante</CardTitle>
        <CardDescription>
          Identificación personal y lugar de residencia.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="tipo-documento">Tipo de documento</FieldLabel>
            <NativeSelect
              id="tipo-documento"
              value={form.tipoDocumento}
              onChange={(e) => onFieldChange("tipoDocumento", e.target.value)}
            >
              <option value="CC">Cédula de ciudadanía</option>
              <option value="TI">Tarjeta de identidad</option>
              <option value="RC">Registro civil</option>
              <option value="CE">Cédula de extranjería</option>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="numero-documento">
              Número de documento
            </FieldLabel>
            <Input
              id="numero-documento"
              value={form.numeroDocumento}
              onChange={(e) => onFieldChange("numeroDocumento", e.target.value)}
              placeholder="Ej. 1088342190"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="nombres">Nombres</FieldLabel>
            <Input
              id="nombres"
              value={form.nombres}
              onChange={(e) => onFieldChange("nombres", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="apellidos">Apellidos</FieldLabel>
            <Input
              id="apellidos"
              value={form.apellidos}
              onChange={(e) => onFieldChange("apellidos", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="correo-electronico">
              Correo electrónico
            </FieldLabel>
            <Input
              id="correo-electronico"
              type="email"
              value={form.correo}
              onChange={(e) => onFieldChange("correo", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="telefono">Teléfono</FieldLabel>
            <Input
              id="telefono"
              value={form.telefono}
              onChange={(e) => onFieldChange("telefono", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="fecha-nacimiento">
              Fecha de nacimiento
            </FieldLabel>
            <Input
              id="fecha-nacimiento"
              type="date"
              value={form.fechaNacimiento}
              onChange={(e) => onFieldChange("fechaNacimiento", e.target.value)}
            />
            {edadCalculada !== null ? (
              <span className="text-xs text-muted-foreground">
                Edad calculada: {edadCalculada} años
              </span>
            ) : null}
          </Field>
          <Field>
            <FieldLabel htmlFor="genero">Género</FieldLabel>
            <NativeSelect
              id="genero"
              value={form.genero}
              onChange={(e) => onFieldChange("genero", e.target.value)}
            >
              <option value="Femenino">Femenino</option>
              <option value="Masculino">Masculino</option>
              <option value="No binario">No binario</option>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="departamento">Departamento</FieldLabel>
            <NativeSelect
              id="departamento"
              value={form.departamento}
              onChange={(e) => onDepartamentoChange(e.target.value)}
            >
              {DEPARTAMENTOS_COLOMBIA.map((dep) => (
                <option key={dep.id} value={dep.departamento}>
                  {dep.departamento}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="ciudad">Ciudad o municipio</FieldLabel>
            <NativeSelect
              id="ciudad"
              value={form.ciudad}
              onChange={(e) => onFieldChange("ciudad", e.target.value)}
            >
              {ciudadesDepartamento.map((ciudad) => (
                <option key={ciudad} value={ciudad}>
                  {ciudad}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="barrio">Barrio</FieldLabel>
            <Input
              id="barrio"
              value={form.barrio}
              onChange={(e) => onFieldChange("barrio", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="direccion">Dirección de residencia</FieldLabel>
            <Input
              id="direccion"
              value={form.direccion}
              onChange={(e) => onFieldChange("direccion", e.target.value)}
            />
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
