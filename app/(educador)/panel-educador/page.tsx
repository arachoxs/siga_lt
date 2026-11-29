import { PanelOverview } from "@/components/panel/panel-overview"
import { getSessionProfileAction } from "@/features/auth/auth.actions"

export default async function PanelEducadorPage() {
  const res = await getSessionProfileAction()
  const nombre = res.success && res.data ? res.data.nombre : "Usuario"

  return <PanelOverview nombre={nombre} sectionTitle="Espacio Docente" />
}
