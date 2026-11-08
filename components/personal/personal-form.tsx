"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PAISES_VALIDOS, DEPARTAMENTOS_COLOMBIA } from "@/lib/schemas/geografia.schemas";
import { registerPersonalSchema } from "@/features/personal/personal.schemas";
import { registerPersonalAction } from "@/features/personal/personal.actions";
import { GraduationCap, ShieldCheck } from "@phosphor-icons/react";

export function PersonalForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [rolSeleccionado, setRolSeleccionado] = useState<"EDUCADOR" | "ADMINISTRATIVO">("EDUCADOR");
  const [paisSeleccionado, setPaisSeleccionado] = useState("Colombia");
  const [departamentoSeleccionado, setDepartamentoSeleccionado] = useState("");
  const [ciudadSeleccionada, setCiudadSeleccionada] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const selectClassName =
    "font-sans h-9 w-full rounded-3xl border border-transparent bg-input/50 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

  const ciudadesDisponibles =
    DEPARTAMENTOS_COLOMBIA.find((d) => d.departamento === departamentoSeleccionado)?.ciudades ?? [];

  function validateSingleField(name: string, value: string, currentData?: Record<string, unknown>) {
    // Si se valida fecha_nacimiento aislada, proveer placeholders válidos para campos requeridos por el schema base
    const baseMockData: Record<string, unknown> =
      name === "fecha_nacimiento"
        ? {
            tipo_documento: "CC",
            numero_documento: "1000000000",
            nombre: "Mock",
            apellidos: "Mock",
            genero: "MASCULINO",
            email: "mock@lucytejada.app",
          }
        : {};

    const dataToValidate = {
      ...baseMockData,
      rol: rolSeleccionado,
      pais_origen: paisSeleccionado,
      ciudad_origen: ciudadSeleccionada || undefined,
      ...currentData,
      [name]: value,
    };

    const result = registerPersonalSchema.safeParse(dataToValidate);
    if (!result.success) {
      const issues = result.error.flatten().fieldErrors;
      const fieldError = issues[name as keyof typeof issues];
      if (fieldError && fieldError.length > 0) {
        setFieldErrors((prev) => ({ ...prev, [name]: fieldError }));
        return;
      }
    }

    // Si pasó sin error para este campo, lo removemos
    setFieldErrors((prev) => {
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });
  }

  function handleFieldChange(name: string, value: string) {
    // Si ya había un error en este campo, validar inmediatamente para removerlo al corregir
    if (fieldErrors[name]) {
      validateSingleField(name, value);
    }
  }

  function handleFieldBlur(name: string, value: string) {
    if (name === "ciudad_origen" && paisSeleccionado === "Colombia") {
      if (!value) {
        setFieldErrors((prev) => ({
          ...prev,
          ciudad_origen: ["El municipio es requerido"],
        }));
        return;
      }
    }
    validateSingleField(name, value);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const formData = new FormData(event.currentTarget);
    const rawData = Object.fromEntries(formData.entries());
    const newErrors: Record<string, string[]> = {};

    // 1. Validar departamento obligatorio en el cliente para Colombia
    if (paisSeleccionado === "Colombia" && !departamentoSeleccionado) {
      newErrors.departamento = ["El departamento es requerido"];
    }

    // 2. Validar ciudad obligatoria en el cliente para Colombia
    if (paisSeleccionado === "Colombia" && (!ciudadSeleccionada || ciudadSeleccionada === "")) {
      newErrors.ciudad_origen = ["El municipio es requerido"];
    }

    // Normalizar ciudad_origen opcional si viene vacía y el país no es Colombia
    if (rawData.pais_origen !== "Colombia" && !rawData.ciudad_origen) {
      delete rawData.ciudad_origen;
    }

    const result = registerPersonalSchema.safeParse(rawData);
    if (!result.success) {
      const parsedErrors = result.error.flatten().fieldErrors;
      setFieldErrors({ ...newErrors, ...parsedErrors });
      return;
    }

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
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
        setSuccessMessage("Colaborador vinculado con éxito. Se ha enviado la invitación al correo electrónico institucional.");
        formRef.current?.reset();
        setDepartamentoSeleccionado("");
        setCiudadSeleccionada("");
        setRolSeleccionado("EDUCADOR");
        setPaisSeleccionado("Colombia");
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form ref={formRef} className="space-y-5" noValidate onSubmit={handleSubmit}>
      {successMessage && (
        <div
          role="status"
          className="rounded-2xl border border-primary/20 bg-primary/10 p-3.5 text-sm text-primary font-medium"
        >
          {successMessage}
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive font-medium"
        >
          {serverError}
        </div>
      )}

      {/* Selector destacado de Rol mediante Radio Cards */}
      <div className="space-y-3">
        <Label className="text-sm font-semibold text-foreground">
          Rol del colaborador en la institución
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Rol del colaborador">
          <label
            htmlFor="rol-educador"
            className={`flex items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
              rolSeleccionado === "EDUCADOR"
                ? "border-primary shadow-xs"
                : "border-border/60 hover:border-border hover:bg-muted/30"
            }`}
          >
            <input
              type="radio"
              id="rol-educador"
              name="rol"
              value="EDUCADOR"
              checked={rolSeleccionado === "EDUCADOR"}
              onChange={() => setRolSeleccionado("EDUCADOR")}
              className="sr-only"
            />
            <GraduationCap className="h-5 w-5 text-black dark:text-white" />
            <span className="font-medium text-sm text-foreground">Educador</span>
          </label>

          <label
            htmlFor="rol-administrativo"
            className={`flex items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
              rolSeleccionado === "ADMINISTRATIVO"
                ? "border-primary shadow-xs"
                : "border-border/60 hover:border-border hover:bg-muted/30"
            }`}
          >
            <input
              type="radio"
              id="rol-administrativo"
              name="rol"
              value="ADMINISTRATIVO"
              checked={rolSeleccionado === "ADMINISTRATIVO"}
              onChange={() => setRolSeleccionado("ADMINISTRATIVO")}
              className="sr-only"
            />
            <ShieldCheck className="h-5 w-5 text-black dark:text-white" />
            <span className="font-medium text-sm text-foreground">Administrativo</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tipo_documento">Tipo de documento</Label>
          <select
            id="tipo_documento"
            name="tipo_documento"
            defaultValue=""
            className={selectClassName}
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
            className={selectClassName}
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

      <div className={`grid grid-cols-1 ${paisSeleccionado === "Colombia" ? "md:grid-cols-3" : "md:grid-cols-1"} gap-4`}>
        <div className="space-y-2">
          <Label htmlFor="pais_origen">País de origen</Label>
          <select
            id="pais_origen"
            name="pais_origen"
            value={paisSeleccionado}
            onChange={(e) => {
              setPaisSeleccionado(e.target.value);
              setDepartamentoSeleccionado("");
              setCiudadSeleccionada("");
            }}
            className={selectClassName}
          >
            {PAISES_VALIDOS.map((pais) => (
              <option key={pais} value={pais}>
                {pais}
              </option>
            ))}
          </select>
          {fieldErrors.pais_origen && (
            <p className="text-xs text-destructive">{fieldErrors.pais_origen[0]}</p>
          )}
        </div>

        {paisSeleccionado === "Colombia" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="departamento_filtro">Departamento</Label>
              <select
                id="departamento_filtro"
                value={departamentoSeleccionado}
                onChange={(e) => {
                  setDepartamentoSeleccionado(e.target.value);
                  setCiudadSeleccionada("");
                  if (e.target.value) {
                    setFieldErrors((prev) => {
                      const updated = { ...prev };
                      delete updated.departamento;
                      return updated;
                    });
                  }
                }}
                onBlur={() => {
                  if (paisSeleccionado === "Colombia" && !departamentoSeleccionado) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      departamento: ["El departamento es requerido"],
                    }));
                  }
                }}
                className={selectClassName}
              >
                <option value="">Seleccione un departamento</option>
                {DEPARTAMENTOS_COLOMBIA.map((d) => (
                  <option key={d.departamento} value={d.departamento}>
                    {d.departamento}
                  </option>
                ))}
              </select>
              {fieldErrors.departamento && (
                <p className="text-xs text-destructive">{fieldErrors.departamento[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="ciudad_origen">Ciudad de origen</Label>
              <select
                id="ciudad_origen"
                name="ciudad_origen"
                value={ciudadSeleccionada}
                onChange={(e) => {
                  setCiudadSeleccionada(e.target.value);
                  handleFieldChange("ciudad_origen", e.target.value);
                }}
                onBlur={(e) => handleFieldBlur("ciudad_origen", e.target.value)}
                className={selectClassName}
              >
                <option value="">Seleccione una ciudad</option>
                {ciudadesDisponibles.map((ciudad, idx) => (
                  <option key={`${departamentoSeleccionado}-${ciudad}-${idx}`} value={ciudad}>
                    {ciudad}
                  </option>
                ))}
              </select>
              {fieldErrors.ciudad_origen && (
                <p className="text-xs text-destructive">{fieldErrors.ciudad_origen[0]}</p>
              )}
            </div>
          </>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Correo electrónico institucional</Label>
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
        <Button type="submit" isDisabled={isPending} className="w-full py-5 text-base font-bold">
          {isPending ? "Vinculando..." : "Vincular colaborador"}
        </Button>
      </div>
    </form>
  );
}
