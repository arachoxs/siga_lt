import type * as React from "react"
import { EducadorPanelShell } from "@/components/panel/educador-panel-shell"
import { getSessionProfileAction } from "@/features/auth/auth.actions"

export default async function EducadorLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const res = await getSessionProfileAction()
  const user =
    res.success && res.data ? res.data : { nombre: "Usuario", email: "" }

  return (
    <EducadorPanelShell user={{ nombre: user.nombre, email: user.email }}>
      {children}
    </EducadorPanelShell>
  )
}
