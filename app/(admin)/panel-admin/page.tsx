import {
  ClockCounterClockwise,
  GraduationCap,
  Users,
} from "@phosphor-icons/react/dist/ssr"
import {
  PanelOverview,
  type PanelOverviewModule,
} from "@/components/panel/panel-overview"
import { getSessionProfileAction } from "@/features/auth/auth.actions"

export default async function PanelAdminPage() {
  const res = await getSessionProfileAction()
  const user =
    res.success && res.data ? res.data : { nombre: "Usuario", rol: null }
  const isSuperadmin = user.rol === "SUPERADMINISTRADOR"

  const modules: PanelOverviewModule[] = [
    ...(isSuperadmin
      ? [
          {
            title: "Personal",
            href: "/panel/personal",
            icon: Users,
          },
          {
            title: "Auditoría",
            href: "/panel/auditoria",
            icon: ClockCounterClockwise,
          },
        ]
      : []),
    {
      title: "Programas",
      href: "/panel/programas",
      icon: GraduationCap,
    },
  ]

  return <PanelOverview nombre={user.nombre} modules={modules} />
}
