"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerPersonalAction } from "@/features/personal/personal.actions";
import { toast } from "sonner";
import { PersonalRoleSelector } from "./personal-role-selector";
import { PersonalGeografiaFields } from "./personal-geografia-fields";
import {
  validatePersonalField,
  validatePersonalFormClient,
} from "./personal-form.helpers";

interface PersonalFormProps {
  onSuccess?: () => void;
}

const SELECT_CLASS_NAME =
  "font-sans h-9 w-full rounded-3xl border border-transparent bg-input/50 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

export function PersonalForm({ onSuccess }: PersonalFormProps = {}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [rolSeleccionado, setRolSeleccionado] = useState<"EDUCADOR" | "ADMINISTRATIVO">("EDUCADOR");
  const [paisSeleccionado, setPaisSeleccionado] = useState("Colombia");
  const [departamentoSeleccionado, setDepartamentoSeleccionado] = useState("");
  const [ciudadSeleccionada, setCiudadSeleccionada] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  function applyFieldValidation(name: string, value: string) {
    const error = validatePersonalField({
      name,
      value,
      rol: rolSeleccionado,
      pais: paisSeleccionado,
      ciudad: ciudadSeleccionada,
    });

    setFieldErrors((prev) => {
      const updated = { ...prev };
      if (error) {
        updated[name] = error;
      } else {
        delete updated[name];
      }
      return updated;
    });
  }

  function handleFieldChange(name: string, value: string) {
    if (fieldErrors[name]) {
      applyFieldValidation(name, value);
    }
  }

  function handleFieldBlur(name: string, value: string) {
    if (name === "ciudad_origen" && paisSeleccionado === "Colombia" && !value) {
      setFieldErrors((prev) => ({
        ...prev,
        ciudad_origen: ["El municipio es requerido"],
      }));
      return;
    }
    applyFieldValidation(name, value);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const formData = new FormData(event.currentTarget);
    const { errors } = validatePersonalFormClient(
      formData,
      paisSeleccionado,
      departamentoSeleccionado,
      ciudadSeleccionada
    );

    if (errors) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsPending(true);

    try {
      const response = await registerPersonalAction(formData);
      if (!response.success) {
        setServerError(response.error);
        if (response.fieldErrors) {
          setFieldErrors(response.fieldErrors);
        }
      } else {
        toast.success("Colaborador vinculado con éxito", {
          description: "Se ha enviado la invitación al correo electrónico.",
        });
        formRef.current?.reset();
        setDepartamentoSeleccionado("");
        setCiudadSeleccionada("");
        setRolSeleccionado("EDUCADOR");
        setPaisSeleccionado("Colombia");
        onSuccess?.();
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form ref={formRef} className="space-y-5" noValidate onSubmit={handleSubmit}>
      {serverError && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive font-medium"
        >
          {serverError}
        </div>
      )}

      <PersonalRoleSelector value={rolSeleccionado} onChange={setRolSeleccionado} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tipo_documento">Tipo de documento</Label>
          <select
            id="tipo_documento"
            name="tipo_documento"
            defaultValue=""
            className={SELECT_CLASS_NAME}
            onChange={(e) => handleFieldChange("tipo_documento", e.target.value)}
            onBlur={(e) => handleFieldBlur("tipo_documento", e.target.value)}
          >
            <option value="">Seleccionar</option>
            <option value="CC">Cédula de Ciudadanía (CC)</option>
            <option value="CE">Cédula de Extranjería (CE)</option>
            <option value="PASAPORTE">Pasaporte</option>
            <option value="PEP">Permiso Especial de Permanencia (PEP)</option>
            <option value="PPT">Permiso por Protección Temporal (PPT)</option>
            <option value="OTRO">Otro</option>
          </select>
          {fieldErrors.tipo_documento && (
            <p className="text-xs text-destructive">{fieldErrors.tipo_documento[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="numero_documento">Número de documento</Label>
          <Input
            id="numero_documento"
            name="numero_documento"
            placeholder="1000000001"
            onChange={(e) => handleFieldChange("numero_documento", e.target.value)}
            onBlur={(e) => handleFieldBlur("numero_documento", e.target.value)}
          />
          {fieldErrors.numero_documento && (
            <p className="text-xs text-destructive">{fieldErrors.numero_documento[0]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombres</Label>
          <Input
            id="nombre"
            name="nombre"
            placeholder="Carlos"
            onChange={(e) => handleFieldChange("nombre", e.target.value)}
            onBlur={(e) => handleFieldBlur("nombre", e.target.value)}
          />
          {fieldErrors.nombre && (
            <p className="text-xs text-destructive">{fieldErrors.nombre[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="apellidos">Apellidos</Label>
          <Input
            id="apellidos"
            name="apellidos"
            placeholder="Gómez"
            onChange={(e) => handleFieldChange("apellidos", e.target.value)}
            onBlur={(e) => handleFieldBlur("apellidos", e.target.value)}
          />
          {fieldErrors.apellidos && (
            <p className="text-xs text-destructive">{fieldErrors.apellidos[0]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fecha_nacimiento">Fecha de nacimiento</Label>
          <Input
            id="fecha_nacimiento"
            name="fecha_nacimiento"
            type="date"
            className="font-sans"
            onChange={(e) => handleFieldChange("fecha_nacimiento", e.target.value)}
            onBlur={(e) => handleFieldBlur("fecha_nacimiento", e.target.value)}
          />
          {fieldErrors.fecha_nacimiento && (
            <p className="text-xs text-destructive">{fieldErrors.fecha_nacimiento[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="genero">Género</Label>
          <select
            id="genero"
            name="genero"
            defaultValue=""
            className={SELECT_CLASS_NAME}
            onChange={(e) => handleFieldChange("genero", e.target.value)}
            onBlur={(e) => handleFieldBlur("genero", e.target.value)}
          >
            <option value="">Seleccionar</option>
            <option value="MASCULINO">Masculino</option>
            <option value="FEMENINO">Femenino</option>
            <option value="OTRO">Otro</option>
          </select>
          {fieldErrors.genero && (
            <p className="text-xs text-destructive">{fieldErrors.genero[0]}</p>
          )}
        </div>
      </div>

      <PersonalGeografiaFields
        paisSeleccionado={paisSeleccionado}
        departamentoSeleccionado={departamentoSeleccionado}
        ciudadSeleccionada={ciudadSeleccionada}
        fieldErrors={fieldErrors}
        selectClassName={SELECT_CLASS_NAME}
        onPaisChange={(pais) => {
          setPaisSeleccionado(pais);
          setDepartamentoSeleccionado("");
          setCiudadSeleccionada("");
        }}
        onDepartamentoChange={(depto) => {
          setDepartamentoSeleccionado(depto);
          setCiudadSeleccionada("");
          if (depto) {
            setFieldErrors((prev) => {
              const updated = { ...prev };
              delete updated.departamento;
              return updated;
            });
          }
        }}
        onDepartamentoBlur={() => {
          if (paisSeleccionado === "Colombia" && !departamentoSeleccionado) {
            setFieldErrors((prev) => ({
              ...prev,
              departamento: ["El departamento es requerido"],
            }));
          }
        }}
        onCiudadChange={(ciudad) => {
          setCiudadSeleccionada(ciudad);
          handleFieldChange("ciudad_origen", ciudad);
        }}
        onCiudadBlur={(ciudad) => handleFieldBlur("ciudad_origen", ciudad)}
      />

      <div className="space-y-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="colaborador@lucytejada.app"
          onChange={(e) => handleFieldChange("email", e.target.value)}
          onBlur={(e) => handleFieldBlur("email", e.target.value)}
        />
        {fieldErrors.email && (
          <p className="text-xs text-destructive">{fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="pt-4">
        <Button type="submit" className="w-full" isDisabled={isPending}>
          {isPending ? "Vinculando colaborador..." : "Vincular colaborador"}
        </Button>
      </div>
    </form>
  );
}
