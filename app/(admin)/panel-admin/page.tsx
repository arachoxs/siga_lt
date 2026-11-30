import {
  ChartBar,
  ClockCounterClockwise,
  GraduationCap,
  ShieldCheck,
  Student,
  Users,
  UsersThree,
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
            imageSrc: "/images/panel-personal.jpg",
            imageAlt: "Equipo de colaboradores trabajando juntos",
          },
          {
            title: "Auditoría",
            href: "/panel/auditoria",
            icon: ClockCounterClockwise,
            imageSrc: "/images/panel-auditoria.jpg",
            imageAlt: "Candado de seguridad sobre teclado",
          },
        ]
      : []),
    {
      title: "Programas",
      href: "/panel/programas",
      icon: GraduationCap,
      imageSrc: "/images/panel-programas.jpg",
      imageAlt: "Taller artístico de formación cultural",
    },
    {
      title: "Grupos",
      href: "/panel/grupos",
      icon: UsersThree,
      imageSrc: "/images/panel-grupos.jpg",
      imageAlt: "Auditorio teatral con grupos de formación cultural",
    },
    {
      title: "Estudiantes",
      href: "/panel/estudiantes",
      icon: Student,
      imageSrc: "/images/panel-estudiantes.jpg",
      imageAlt: "Estudiante trabajando en cuaderno de dibujo",
    },
    {
      title: "Analítica",
      href: "/panel/dashboards",
      icon: ChartBar,
      imageSrc: "/images/panel-dashboards.jpg",
      imageAlt: "Tableros y gráficos analíticos de gestión",
    },
    {
      title: "Seguridad",
      href: "/panel/seguridad",
      icon: ShieldCheck,
      imageSrc: "/images/panel-seguridad.jpg",
      imageAlt: "Llaves de acceso y protección de cuenta",
    },
  ]

  return <PanelOverview nombre={user.nombre} modules={modules} />
}
