"use client"

import type * as React from "react"
import { House } from "@phosphor-icons/react"
import { PanelShell, type PanelNavItem } from "./panel-shell"

interface EstudiantePanelShellProps {
  user: {
    nombre: string
    email: string
  }
  children: React.ReactNode
}

const ESTUDIANTE_NAV: readonly PanelNavItem[] = [
  { label: "Inicio", href: "/panel", icon: House, exact: true },
]

export function EstudiantePanelShell({
  user,
  children,
}: EstudiantePanelShellProps) {
  return (
    <PanelShell
      navItems={ESTUDIANTE_NAV}
      user={{
        nombre: user.nombre,
        email: user.email,
        roleLabel: "Estudiante",
      }}
    >
      {children}
    </PanelShell>
  )
}
