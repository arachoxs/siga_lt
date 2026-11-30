import {
  CheckSquareOffset,
  ClipboardText,
  ShieldCheck,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr"
import {
  PanelOverview,
  type PanelOverviewModule,
} from "@/components/panel/panel-overview"
import { getSessionProfileAction } from "@/features/auth/auth.actions"

export default async function PanelEducadorPage() {
  const res = await getSessionProfileAction()
  const nombre = res.success && res.data ? res.data.nombre : "Usuario"

  const modules: PanelOverviewModule[] = [
    {
      title: "Mis grupos",
      href: "/panel/mis-grupos",
      icon: UsersThree,
      imageSrc: "/images/edu-grupos.jpg",
      imageAlt: "Clase de formación musical con grupo estudiantil",
    },
    {
      title: "Asistencia",
      href: "/panel/asistencia",
      icon: CheckSquareOffset,
      imageSrc: "/images/edu-asistencia.jpg",
      imageAlt: "Registro y lista de verificación de asistencia",
    },
    {
      title: "Evaluaciones",
      href: "/panel/evaluaciones",
      icon: ClipboardText,
      imageSrc: "/images/edu-evaluaciones.jpg",
      imageAlt: "Cuaderno de notas para evaluación cualitativa",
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
      sectionTitle="Espacio Docente"
      modules={modules}
    />
  )
}
