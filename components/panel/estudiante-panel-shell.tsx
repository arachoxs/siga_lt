"use client"

import type * as React from "react"
import {
  ChartLineUp,
  House,
  ShieldCheck,
  Student,
  UserCircle,
} from "@phosphor-icons/react"
import { PanelShell, type PanelNavItem } from "./panel-shell"

interface EstudiantePanelShellProps {
  user: {
    nombre: string
    email: string
  }
  children: React.ReactNode
}

const ESTUDIANTE_NAV: readonly PanelNavItem[] = [
  { label: "Panel principal", href: "/panel", icon: House, exact: true },
  { label: "Mi matrícula", href: "/panel/mi-matricula", icon: Student },
  { label: "Mi avance", href: "/panel/mi-avance", icon: ChartLineUp },
  { label: "Mi perfil", href: "/panel/mi-perfil", icon: UserCircle },
  { label: "Seguridad", href: "/panel/seguridad", icon: ShieldCheck },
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
