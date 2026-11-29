import type * as React from "react"
import { AdminPanelShell } from "@/components/panel/admin-panel-shell"
import { getSessionProfileAction } from "@/features/auth/auth.actions"

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const res = await getSessionProfileAction()
  const user =
    res.success && res.data
      ? res.data
      : { nombre: "Usuario", email: "", rol: null }
  const adminRole =
    user.rol === "SUPERADMINISTRADOR" ? "SUPERADMINISTRADOR" : "ADMINISTRATIVO"

  return (
    <AdminPanelShell
      role={adminRole}
      user={{ nombre: user.nombre, email: user.email }}
    >
      {children}
    </AdminPanelShell>
  )
}
