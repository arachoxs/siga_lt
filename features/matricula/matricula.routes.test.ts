import { describe, expect, it } from 'vitest'
import { routes } from './matricula.routes'

describe('matricula.routes', () => {
  it('define /matricula y /privacidad como rutas públicas', () => {
    expect(routes['/matricula']).toEqual({ type: 'public' })
    expect(routes['/privacidad']).toEqual({ type: 'public' })
  })
})
