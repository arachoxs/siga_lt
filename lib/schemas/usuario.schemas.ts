import { z } from 'zod'

export const tipoDocumentoEnum = z.enum(
  ['CC', 'TI', 'CE', 'PASAPORTE', 'PEP', 'PPT', 'RC', 'OTRO'],
  {
    message: 'Tipo de documento no válido',
  }
)

export type TipoDocumento = z.infer<typeof tipoDocumentoEnum>

export const perfilBaseSchema = z.object({
  tipo_documento: tipoDocumentoEnum,
  numero_documento: z.string(),
  nombre: z.string(),
  apellidos: z.string(),
  fecha_nacimiento: z.string(),
  genero: z.string(),
  pais_origen: z.string(),
  ciudad_origen: z.string().optional().nullable(),
})
