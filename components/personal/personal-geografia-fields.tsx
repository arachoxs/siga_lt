"use client";

import { Label } from "@/components/ui/label";
import { PAISES_VALIDOS, DEPARTAMENTOS_COLOMBIA } from "@/lib/schemas/geografia.schemas";

interface PersonalGeografiaFieldsProps {
  paisSeleccionado: string;
  departamentoSeleccionado: string;
  ciudadSeleccionada: string;
  fieldErrors: Record<string, string[]>;
  selectClassName: string;
  onPaisChange: (pais: string) => void;
  onDepartamentoChange: (depto: string) => void;
  onDepartamentoBlur: () => void;
  onCiudadChange: (ciudad: string) => void;
  onCiudadBlur: (ciudad: string) => void;
}

export function PersonalGeografiaFields({
  paisSeleccionado,
  departamentoSeleccionado,
  ciudadSeleccionada,
  fieldErrors,
  selectClassName,
  onPaisChange,
  onDepartamentoChange,
  onDepartamentoBlur,
  onCiudadChange,
  onCiudadBlur,
}: PersonalGeografiaFieldsProps) {
  const ciudadesDisponibles =
    DEPARTAMENTOS_COLOMBIA.find((d) => d.departamento === departamentoSeleccionado)?.ciudades ?? [];

  return (
    <div
      className={`grid grid-cols-1 ${
        paisSeleccionado === "Colombia" ? "md:grid-cols-3" : "md:grid-cols-1"
      } gap-4`}
    >
      <div className="space-y-2">
        <Label htmlFor="pais_origen">País de origen</Label>
        <select
          id="pais_origen"
          name="pais_origen"
          value={paisSeleccionado}
          onChange={(e) => onPaisChange(e.target.value)}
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
              onChange={(e) => onDepartamentoChange(e.target.value)}
              onBlur={onDepartamentoBlur}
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
              onChange={(e) => onCiudadChange(e.target.value)}
              onBlur={(e) => onCiudadBlur(e.target.value)}
              className={selectClassName}
            >
              <option value="">Seleccione una ciudad</option>
              {ciudadesDisponibles.map((ciudad) => (
                <option key={ciudad} value={ciudad}>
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
  );
}
