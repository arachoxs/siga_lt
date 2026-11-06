import { describe, it, expect } from 'vitest'
import {
  paisSchema,
  municipioColombiaSchema,
  DEPARTAMENTOS_COLOMBIA,
} from './geografia.schemas'

describe('geografia.schemas (caja negra)', () => {
  it('valida países reales y rechaza países inexistentes o vacíos', () => {
    // Entradas válidas
    expect(paisSchema.safeParse('Colombia').success).toBe(true)
    expect(paisSchema.safeParse('España').success).toBe(true)
    expect(paisSchema.safeParse('Venezuela').success).toBe(true)

    // Entradas inválidas
    expect(paisSchema.safeParse('PaisFalso123').success).toBe(false)
    expect(paisSchema.safeParse('').success).toBe(false)
    expect(paisSchema.safeParse('   ').success).toBe(false)
    expect(paisSchema.safeParse(null).success).toBe(false)
    expect(paisSchema.safeParse(undefined).success).toBe(false)
  })

  it('valida municipios reales de Colombia y rechaza municipios inexistentes o vacíos', () => {
    // Entradas válidas
    expect(municipioColombiaSchema.safeParse('Pereira').success).toBe(true)
    expect(municipioColombiaSchema.safeParse('Dosquebradas').success).toBe(true)
    expect(municipioColombiaSchema.safeParse('Santa Rosa de Cabal').success).toBe(true)
    expect(municipioColombiaSchema.safeParse('Bogotá').success).toBe(true)

    // Entradas inválidas
    expect(municipioColombiaSchema.safeParse('CiudadInventada123').success).toBe(false)
    expect(municipioColombiaSchema.safeParse('').success).toBe(false)
    expect(municipioColombiaSchema.safeParse('   ').success).toBe(false)
    expect(municipioColombiaSchema.safeParse(null).success).toBe(false)
    expect(municipioColombiaSchema.safeParse(undefined).success).toBe(false)
  })

  it('expone el catálogo de departamentos con sus municipios para la UI', () => {
    expect(DEPARTAMENTOS_COLOMBIA.length).toBe(32)

    const risaralda = DEPARTAMENTOS_COLOMBIA.find((d) => d.departamento === 'Risaralda')
    expect(risaralda).toBeDefined()
    expect(risaralda?.ciudades).toContain('Pereira')
  })
})
