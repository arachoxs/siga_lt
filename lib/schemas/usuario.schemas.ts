import { z } from 'zod'

export const perfilBaseSchema = z.object({
  tipo_documento: z.string(),
  numero_documento: z.string(),
  nombre: z.string(),
  apellidos: z.string(),
  fecha_nacimiento: z.string(),
  genero: z.string(),
  pais_origen: z.string(),
  ciudad_origen: z.string().optional().nullable(),
})
