"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PAISES_VALIDOS, DEPARTAMENTOS_COLOMBIA } from "@/lib/schemas/geografia.schemas";
import { GraduationCap, ShieldCheck } from "@phosphor-icons/react";

export function PersonalForm() {
  const [rolSeleccionado, setRolSeleccionado] = useState<"EDUCADOR" | "ADMINISTRATIVO">("EDUCADOR");
  const [paisSeleccionado, setPaisSeleccionado] = useState("Colombia");
  const [departamentoSeleccionado, setDepartamentoSeleccionado] = useState("");
  const [ciudadSeleccionada, setCiudadSeleccionada] = useState("");

  const selectClassName =
    "font-sans h-9 w-full rounded-3xl border border-transparent bg-input/50 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

  const ciudadesDisponibles =
    DEPARTAMENTOS_COLOMBIA.find((d) => d.departamento === departamentoSeleccionado)?.ciudades ?? [];

  return (
    <form className="space-y-5" noValidate>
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
            defaultValue="CC"
            className={selectClassName}
          >
            <option value="CC">Cédula de Ciudadanía (CC)</option>
            <option value="CE">Cédula de Extranjería (CE)</option>
            <option value="PASAPORTE">Pasaporte</option>
            <option value="PEP">Permiso Especial de Permanencia (PEP)</option>
            <option value="PPT">Permiso por Protección Temporal (PPT)</option>
            <option value="OTRO">Otro</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="numero_documento">Número de documento</Label>
          <Input id="numero_documento" name="numero_documento" placeholder="1000000001" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombres</Label>
          <Input id="nombre" name="nombre" placeholder="Carlos" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="apellidos">Apellidos</Label>
          <Input id="apellidos" name="apellidos" placeholder="Gómez" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fecha_nacimiento">Fecha de nacimiento</Label>
          <Input id="fecha_nacimiento" name="fecha_nacimiento" type="date" className="font-sans" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="genero">Género</Label>
          <select
            id="genero"
            name="genero"
            defaultValue="MASCULINO"
            className={selectClassName}
          >
            <option value="MASCULINO">Masculino</option>
            <option value="FEMENINO">Femenino</option>
            <option value="OTRO">Otro</option>
          </select>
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="ciudad_origen">Ciudad de origen</Label>
              <select
                id="ciudad_origen"
                name="ciudad_origen"
                value={ciudadSeleccionada}
                onChange={(e) => setCiudadSeleccionada(e.target.value)}
                className={selectClassName}
              >
                <option value="">Seleccione una ciudad</option>
                {ciudadesDisponibles.map((ciudad, idx) => (
                  <option key={`${departamentoSeleccionado}-${ciudad}-${idx}`} value={ciudad}>
                    {ciudad}
                  </option>
                ))}
              </select>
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
        />
      </div>

      <div className="pt-4">
        <Button type="submit" className="w-full py-5 text-base font-bold">
          Vincular colaborador
        </Button>
      </div>
    </form>
  );
}
