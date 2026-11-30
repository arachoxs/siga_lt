"use client"

import type * as React from "react"
import {
  CheckSquareOffset,
  ClipboardText,
  House,
  ShieldCheck,
  UsersThree,
} from "@phosphor-icons/react"
import { PanelShell, type PanelNavItem } from "./panel-shell"

interface EducadorPanelShellProps {
  user: {
    nombre: string
    email: string
  }
  children: React.ReactNode
}

const EDUCADOR_NAV: readonly PanelNavItem[] = [
  { label: "Panel principal", href: "/panel", icon: House, exact: true },
  { label: "Mis grupos", href: "/panel/mis-grupos", icon: UsersThree },
  { label: "Asistencia", href: "/panel/asistencia", icon: CheckSquareOffset },
  { label: "Evaluaciones", href: "/panel/evaluaciones", icon: ClipboardText },
  { label: "Seguridad", href: "/panel/seguridad", icon: ShieldCheck },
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
