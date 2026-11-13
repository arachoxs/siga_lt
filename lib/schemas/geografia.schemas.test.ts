import { describe, it, expect } from 'vitest'
import {
  paisSchema,
  municipioColombiaSchema,
  DEPARTAMENTOS_COLOMBIA,
} from './geografia.schemas'

describe('geografia.schemas (caja negra)', () => {
  it.each(['Colombia', 'España', 'Venezuela'])('acepta país válido: %s', (pais) => {
    expect(paisSchema.safeParse(pais).success).toBe(true)
  })

  it.each(['PaisFalso123', '', '   ', null, undefined])(
    'rechaza país inválido (%s)',
    (pais) => {
      expect(paisSchema.safeParse(pais).success).toBe(false)
    }
  )

  it.each(['Pereira', 'Dosquebradas', 'Santa Rosa de Cabal', 'Bogotá'])(
    'acepta municipio real de Colombia: %s',
    (municipio) => {
      expect(municipioColombiaSchema.safeParse(municipio).success).toBe(true)
    }
  )

  it.each(['CiudadInventada123', '', '   ', null, undefined])(
    'rechaza municipio inválido (%s)',
    (municipio) => {
      expect(municipioColombiaSchema.safeParse(municipio).success).toBe(false)
    }
  )

  it('expone el catálogo de departamentos con sus municipios para la UI', () => {
    expect(DEPARTAMENTOS_COLOMBIA.length).toBe(32)

    const risaralda = DEPARTAMENTOS_COLOMBIA.find((d) => d.departamento === 'Risaralda')
    expect(risaralda).toBeDefined()
    expect(risaralda?.ciudades).toContain('Pereira')
  })
})
