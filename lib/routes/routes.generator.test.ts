import { describe, it, expect } from 'vitest'
import { generateRouteManifestContent, findRouteFiles } from './routes.generator.mts'

describe('routes.generator', () => {
  it('genera el contenido TypeScript correcto importando desde @/lib/routes', () => {
    const routeFiles = [
      'features/access/access.routes.ts',
      'features/auth/auth.routes.ts',
    ]

    const content = generateRouteManifestContent(routeFiles)

    expect(content).toContain('// ARCHIVO AUTO-GENERADO EN BUILD TIME - NO EDITAR MANUALMENTE')
    expect(content).toContain("import { RoutePolicy } from '@/features/access/access.schemas'")
    expect(content).toContain("import { routes as routes0 } from '@/features/access/access.routes'")
    expect(content).toContain("import { routes as routes1 } from '@/features/auth/auth.routes'")
    expect(content).toContain('export const ROUTE_POLICIES: Record<string, RoutePolicy> = {')
    expect(content).toContain('...routes0,')
    expect(content).toContain('...routes1,')
  })

  it('encuentra archivos *.routes.ts en el árbol de features', () => {
    const files = findRouteFiles('features')
    expect(files.length).toBeGreaterThanOrEqual(4)
  })
})
