import { z } from 'zod'
import paisesData from '@/lib/data/paises.json'
import colombiaData from '@/lib/data/colombia-municipios.json'

// Catálogo y esquema de países
export const PAISES_VALIDOS: readonly string[] = paisesData as string[]
export const PAISES_SET: ReadonlySet<string> = new Set(PAISES_VALIDOS)

export const paisSchema = z
  .string({ required_error: 'El país es requerido' })
  .trim()
  .min(1, 'El país es requerido')
  .refine((val) => PAISES_SET.has(val), { message: 'País no válido' })

// Catálogo de departamentos y municipios (para filtros/UI)
export interface DepartamentoColombia {
  id: number
  departamento: string
  ciudades: string[]
}

export const DEPARTAMENTOS_COLOMBIA: readonly DepartamentoColombia[] = colombiaData as DepartamentoColombia[]

// Lista plana, Set y esquema de municipios de Colombia
export const MUNICIPIOS_COLOMBIA: readonly string[] = Array.from(
  new Set(DEPARTAMENTOS_COLOMBIA.flatMap((d) => d.ciudades))
)
export const MUNICIPIOS_COLOMBIA_SET: ReadonlySet<string> = new Set(MUNICIPIOS_COLOMBIA)

export const municipioColombiaSchema = z
  .string({ required_error: 'El municipio es requerido' })
  .trim()
  .min(1, 'El municipio es requerido')
  .refine((val) => MUNICIPIOS_COLOMBIA_SET.has(val), {
    message: 'Ciudad o municipio no válido para Colombia',
  })
