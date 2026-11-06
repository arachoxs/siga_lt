import { describe, it, expect } from 'vitest'
import {
  paisEnum,
  PAISES_VALIDOS,
  MUNICIPIOS_COLOMBIA,
  DEPARTAMENTOS_COLOMBIA,
} from './geografia.schemas'

describe('geografia.schemas', () => {
  it('valida países válidos y rechaza países no existentes en el catálogo', () => {
    // Casos válidos
    expect(paisEnum.safeParse('Colombia').success).toBe(true)
    expect(paisEnum.safeParse('España').success).toBe(true)
    expect(paisEnum.safeParse('Venezuela').success).toBe(true)

    // Casos inválidos
    const invalidResult = paisEnum.safeParse('PaisInexistente123')
    expect(invalidResult.success).toBe(false)
    if (!invalidResult.success) {
      expect(invalidResult.error.issues[0].message).toBe('País no válido')
    }

    // La lista de países debe estar poblada
    expect(PAISES_VALIDOS.length).toBeGreaterThan(200)
    expect(PAISES_VALIDOS).toContain('Colombia')
  })

  it('contiene la lista de municipios de Colombia con ciudades representativas como Pereira', () => {
    expect(MUNICIPIOS_COLOMBIA.length).toBeGreaterThan(1000)
    expect(MUNICIPIOS_COLOMBIA).toContain('Pereira')
    expect(MUNICIPIOS_COLOMBIA).toContain('Dosquebradas')
    expect(MUNICIPIOS_COLOMBIA).toContain('Santa Rosa de Cabal')
    expect(MUNICIPIOS_COLOMBIA).toContain('Bogotá')
  })

  it('expone la estructura de departamentos con sus municipios para la UI', () => {
    expect(DEPARTAMENTOS_COLOMBIA.length).toBe(32)

    const risaralda = DEPARTAMENTOS_COLOMBIA.find((d) => d.departamento === 'Risaralda')
    expect(risaralda).toBeDefined()
    expect(risaralda?.ciudades).toContain('Pereira')
    expect(risaralda?.ciudades).toContain('Dosquebradas')
  })
})
