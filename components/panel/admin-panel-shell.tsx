"use client"

import type * as React from "react"
import {
  ChartBar,
  ClockCounterClockwise,
  GraduationCap,
  House,
  ShieldCheck,
  Student,
  Users,
  UsersThree,
} from "@phosphor-icons/react"
import { PanelShell, type PanelNavItem } from "./panel-shell"

export type AdminPanelRole = "SUPERADMINISTRADOR" | "ADMINISTRATIVO"

interface AdminPanelShellProps {
  role: AdminPanelRole
  user: {
    nombre: string
    email: string
  }
  children: React.ReactNode
}

const ADMIN_BASE_NAV: readonly PanelNavItem[] = [
  { label: "Panel principal", href: "/panel", icon: House, exact: true },
  { label: "Programas", href: "/panel/programas", icon: GraduationCap },
  { label: "Grupos", href: "/panel/grupos", icon: UsersThree },
  { label: "Estudiantes", href: "/panel/estudiantes", icon: Student },
  { label: "Analítica", href: "/panel/dashboards", icon: ChartBar },
  { label: "Seguridad", href: "/panel/seguridad", icon: ShieldCheck },
]

const SUPERADMIN_EXTRA_NAV: readonly PanelNavItem[] = [
  { label: "Personal", href: "/panel/personal", icon: Users },
  { label: "Auditoría", href: "/panel/auditoria", icon: ClockCounterClockwise },
]

const ROLE_LABELS: Record<AdminPanelRole, string> = {
  SUPERADMINISTRADOR: "Superadministrador",
  ADMINISTRATIVO: "Administrativo",
}

export function AdminPanelShell({
  role,
  user,
  children,
}: AdminPanelShellProps) {
  const navItems: readonly PanelNavItem[] =
    role === "SUPERADMINISTRADOR"
      ? [ADMIN_BASE_NAV[0], ...SUPERADMIN_EXTRA_NAV, ...ADMIN_BASE_NAV.slice(1)]
      : ADMIN_BASE_NAV

  return (
    <PanelShell
      navItems={navItems}
      user={{
        nombre: user.nombre,
        email: user.email,
        roleLabel: ROLE_LABELS[role],
      }}
    >
      {children}
    </PanelShell>
  )
}
