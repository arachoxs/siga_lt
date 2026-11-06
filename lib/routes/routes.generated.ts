// ARCHIVO AUTO-GENERADO EN BUILD TIME - NO EDITAR MANUALMENTE
// Generado por lib/routes/routes.generator.ts

import { RoutePolicy } from '@/features/access/access.schemas'
import { routes as routes0 } from '@/features/access/access.routes'
import { routes as routes1 } from '@/features/auth/auth.routes'
import { routes as routes2 } from '@/features/panel/panel.routes'
import { routes as routes3 } from '@/features/personal/personal.routes'

export const ROUTE_POLICIES: Record<string, RoutePolicy> = {
  ...routes0,
  ...routes1,
  ...routes2,
  ...routes3,
}
