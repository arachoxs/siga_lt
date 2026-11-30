import { LandingPage } from "@/components/landing/landing-page"
import type { RolUsuario } from "@/features/access/access.schemas"
import { getSessionProfileAction } from "@/features/auth/auth.actions"

export const dynamic = "force-dynamic"

const ROLE_LABELS: Record<RolUsuario, string> = {
  SUPERADMINISTRADOR: "Superadministrador",
  ADMINISTRATIVO: "Administrativo",
  EDUCADOR: "Educador",
  ESTUDIANTE: "Estudiante",
}

export default async function Home() {
  const res = await getSessionProfileAction()
  const user =
    res.success && res.data && res.data.rol
      ? { nombre: res.data.nombre, roleLabel: ROLE_LABELS[res.data.rol] }
      : null

  return <LandingPage user={user} />
}
