import type * as React from "react"
import { EstudiantePanelShell } from "@/components/panel/estudiante-panel-shell"
import { getSessionProfileAction } from "@/features/auth/auth.actions"

export default async function EstudianteLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const res = await getSessionProfileAction()
  const user =
    res.success && res.data ? res.data : { nombre: "Usuario", email: "" }

  return (
    <EstudiantePanelShell user={{ nombre: user.nombre, email: user.email }}>
      {children}
    </EstudiantePanelShell>
  )
}
