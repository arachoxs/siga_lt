// ARCHIVO AUTO-GENERADO EN BUILD TIME - NO EDITAR MANUALMENTE
// Generado por lib/routes/routes.generator.ts

import { RoutePolicy } from '@/features/access/access.schemas'
import { routes as routes0 } from '@/features/access/access.routes'
import { routes as routes1 } from '@/features/analitica/analitica.routes'
import { routes as routes2 } from '@/features/auditoria/auditoria.routes'
import { routes as routes3 } from '@/features/auth/auth.routes'
import { routes as routes4 } from '@/features/educador/educador.routes'
import { routes as routes5 } from '@/features/estudiante/estudiante.routes'
import { routes as routes6 } from '@/features/grupos/grupos.routes'
import { routes as routes7 } from '@/features/matricula/matricula.routes'
import { routes as routes8 } from '@/features/panel.routes'
import { routes as routes9 } from '@/features/personal/personal.routes'
import { routes as routes10 } from '@/features/programas/programas.routes'
import { routes as routes11 } from '@/features/seguridad/seguridad.routes'

export const ROUTE_POLICIES: Record<string, RoutePolicy> = {
  ...routes0,
  ...routes1,
  ...routes2,
  ...routes3,
  ...routes4,
  ...routes5,
  ...routes6,
  ...routes7,
  ...routes8,
  ...routes9,
  ...routes10,
  ...routes11,
}
