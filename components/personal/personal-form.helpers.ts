import { registerPersonalSchema } from "@/features/personal/personal.schemas";

interface ValidatePersonalFieldParams {
  name: string;
  value: string;
  rol: "EDUCADOR" | "ADMINISTRATIVO";
  pais: string;
  ciudad: string;
  currentData?: Record<string, unknown>;
}

export function validatePersonalField({
  name,
  value,
  rol,
  pais,
  ciudad,
  currentData,
}: ValidatePersonalFieldParams): string[] | null {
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
    rol,
    pais_origen: pais,
    ciudad_origen: ciudad || undefined,
    ...currentData,
    [name]: value,
  };

  const result = registerPersonalSchema.safeParse(dataToValidate);
  if (!result.success) {
    const issues = result.error.flatten().fieldErrors;
    const fieldError = issues[name as keyof typeof issues];
    if (fieldError && fieldError.length > 0) {
      return fieldError;
    }
  }

  return null;
}

export function validatePersonalFormClient(
  formData: FormData,
  pais: string,
  departamento: string,
  ciudad: string
): { errors: Record<string, string[]> | null; rawData: Record<string, unknown> } {
  const rawData = Object.fromEntries(formData.entries());
  const newErrors: Record<string, string[]> = {};

  if (pais === "Colombia" && !departamento) {
    newErrors.departamento = ["El departamento es requerido"];
  }

  if (pais === "Colombia" && (!ciudad || ciudad === "")) {
    newErrors.ciudad_origen = ["El municipio es requerido"];
  }

  if (rawData.pais_origen !== "Colombia" && !rawData.ciudad_origen) {
    delete rawData.ciudad_origen;
  }

  const result = registerPersonalSchema.safeParse(rawData);
  if (!result.success) {
    const parsedErrors = result.error.flatten().fieldErrors;
    return { errors: { ...newErrors, ...parsedErrors }, rawData };
  }

  if (Object.keys(newErrors).length > 0) {
    return { errors: newErrors, rawData };
  }

  return { errors: null, rawData };
}
