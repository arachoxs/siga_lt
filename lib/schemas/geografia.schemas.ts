import { z } from 'zod'
import paisesData from '@/lib/data/paises.json'
import colombiaData from '@/lib/data/colombia-municipios.json'

// Catálogo de países
export const PAISES_VALIDOS = paisesData as readonly string[]
export const paisEnum = z.enum(PAISES_VALIDOS as [string, ...string[]], {
  errorMap: () => ({ message: 'País no válido' }),
})

// Catálogo de departamentos y municipios (para uso en UI/filtros de selector)
export interface DepartamentoColombia {
  id: number
  departamento: string
  ciudades: string[]
}

export const DEPARTAMENTOS_COLOMBIA = colombiaData as readonly DepartamentoColombia[]

// Lista plana de municipios válidos para validación de backend
export const MUNICIPIOS_COLOMBIA: readonly string[] = Array.from(
  new Set(DEPARTAMENTOS_COLOMBIA.flatMap((d) => d.ciudades))
)
