import fs from 'node:fs'
import path from 'node:path'

/**
 * Convierte una ruta relativa de archivo a un path alias limpio de TypeScript (@/...).
 */
function toAliasImportPath(filePath: string): string {
  const normalized = filePath.replace(/\\/g, '/').replace(/\.ts$/, '')
  return normalized.startsWith('@/') ? normalized : `@/${normalized}`
}

/**
 * Genera el código TypeScript para routes.generated.ts a partir de la lista de archivos *.routes.ts.
 */
export function generateRouteManifestContent(
  routeFiles: string[]
): string {
  const imports: string[] = [
    '// ARCHIVO AUTO-GENERADO EN BUILD TIME - NO EDITAR MANUALMENTE',
    '// Generado por lib/routes/routes.generator.ts',
    '',
    "import { RoutePolicy } from '@/features/access/access.schemas'",
  ]

  const spreads: string[] = []

  routeFiles.forEach((file, index) => {
    const importVar = `routes${index}`
    const importPath = toAliasImportPath(file)
    imports.push(`import { routes as ${importVar} } from '${importPath}'`)
    spreads.push(`  ...${importVar},`)
  })

  return `${imports.join('\n')}

export const ROUTE_POLICIES: Record<string, RoutePolicy> = {
${spreads.join('\n')}
}
`
}

/**
 * Escanea recursivamente el directorio de features buscando archivos *.routes.ts.
 */
export function findRouteFiles(baseDir = 'features'): string[] {
  if (!fs.existsSync(baseDir)) return []

  const entries = fs.readdirSync(baseDir, { recursive: true, withFileTypes: true })
  const routeFiles: string[] = []

  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith('.routes.ts')) {
      const parent = entry.parentPath ?? entry.path ?? baseDir
      const fullPath = path.join(parent, entry.name)
      routeFiles.push(fullPath.replace(/\\/g, '/'))
    }
  }

  return routeFiles.sort()
}

/**
 * Ejecuta el escaneo y escribe el archivo routes.generated.ts en lib/routes.
 */
export function generateRouteManifest(
  featuresDir = 'features',
  targetDir = 'lib/routes'
): void {
  const files = findRouteFiles(featuresDir)
  const content = generateRouteManifestContent(files)
  const outputPath = path.join(targetDir, 'routes.generated.ts')

  fs.mkdirSync(targetDir, { recursive: true })
  if (fs.existsSync(outputPath) && fs.readFileSync(outputPath, 'utf-8') === content) {
    console.log(`[routes.generator] ${outputPath} actualizado (${files.length} archivos de rutas).`)
    return
  }

  const tempPath = path.join(targetDir, `.routes.generated.${process.pid}.tmp`)
  fs.writeFileSync(tempPath, content, 'utf-8')
  fs.renameSync(tempPath, outputPath)
  console.log(`[routes.generator] Generado ${outputPath} con ${files.length} archivos de rutas.`)
}

// Auto-ejecución cuando se invoca desde Node (pnpm codegen:routes)
const isMain = process.argv[1] && (
  process.argv[1].endsWith('routes.generator.ts') ||
  process.argv[1].endsWith('routes.generator.js') ||
  process.argv[1].includes('routes.generator')
)

if (isMain) {
  generateRouteManifest()
}
