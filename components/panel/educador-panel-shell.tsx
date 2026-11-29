"use client"

import type * as React from "react"
import { House } from "@phosphor-icons/react"
import { PanelShell, type PanelNavItem } from "./panel-shell"

interface EducadorPanelShellProps {
  user: {
    nombre: string
    email: string
  }
  children: React.ReactNode
}

const EDUCADOR_NAV: readonly PanelNavItem[] = [
  { label: "Inicio", href: "/panel", icon: House, exact: true },
]

export function EducadorPanelShell({
  user,
  children,
}: EducadorPanelShellProps) {
  return (
    <PanelShell
      navItems={EDUCADOR_NAV}
      user={{
        nombre: user.nombre,
        email: user.email,
        roleLabel: "Educador",
      }}
    >
      {children}
    </PanelShell>
  )
}
