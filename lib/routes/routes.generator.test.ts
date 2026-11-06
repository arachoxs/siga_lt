import { describe, it, expect } from 'vitest'
import { generateRouteManifestContent, findRouteFiles } from './routes.generator'

describe('routes.generator', () => {
  it('genera el manifiesto TypeScript exportando ROUTE_POLICIES con los módulos indicados', () => {
    const routeFiles = [
      'features/access/access.routes.ts',
      'features/auth/auth.routes.ts',
    ]

    const content = generateRouteManifestContent(routeFiles)

    // Verifica el contrato público del archivo generado:
    // 1. Tipado y encabezado
    expect(content).toContain("import { RoutePolicy } from '@/features/access/access.schemas'")
    // 2. Importaciones de los archivos de rutas provistos
    expect(content).toContain("from '@/features/access/access.routes'")
    expect(content).toContain("from '@/features/auth/auth.routes'")
    // 3. Exportación unificada de la constante esperada
    expect(content).toContain('export const ROUTE_POLICIES: Record<string, RoutePolicy> = {')
  })

  it('encuentra archivos *.routes.ts en el árbol de features', () => {
    const files = findRouteFiles('features')
    expect(files.length).toBeGreaterThanOrEqual(1)
    expect(files.every((file) => file.endsWith('.routes.ts'))).toBe(true)
  })
})
