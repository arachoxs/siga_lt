import {
  ChartLineUp,
  ShieldCheck,
  Student,
  UserCircle,
} from "@phosphor-icons/react/dist/ssr"
import {
  PanelOverview,
  type PanelOverviewModule,
} from "@/components/panel/panel-overview"
import { getSessionProfileAction } from "@/features/auth/auth.actions"

export default async function PanelEstudiantePage() {
  const res = await getSessionProfileAction()
  const nombre = res.success && res.data ? res.data.nombre : "Usuario"

  const modules: PanelOverviewModule[] = [
    {
      title: "Mi matrícula",
      href: "/panel/mi-matricula",
      icon: Student,
      imageSrc: "/images/est-matricula.jpg",
      imageAlt: "Auditorio del centro cultural para eventos y formación",
    },
    {
      title: "Mi avance",
      href: "/panel/mi-avance",
      icon: ChartLineUp,
      imageSrc: "/images/est-avance.jpg",
      imageAlt: "Libreta de seguimiento artístico y apuntes",
    },
    {
      title: "Mi perfil",
      href: "/panel/mi-perfil",
      icon: UserCircle,
      imageSrc: "/images/est-perfil.jpg",
      imageAlt: "Estudiante registrando sus datos en libreta",
    },
    {
      title: "Seguridad",
      href: "/panel/seguridad",
      icon: ShieldCheck,
      imageSrc: "/images/panel-seguridad.jpg",
      imageAlt: "Llaves de acceso y protección de cuenta",
    },
  ]

  return (
    <PanelOverview
      nombre={nombre}
      sectionTitle="Portal Estudiantil"
      modules={modules}
    />
  )
}
