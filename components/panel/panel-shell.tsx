"use client"

import type * as React from "react"
import { usePathname } from "next/navigation"
import { LogoutButton } from "@/components/auth/logout-button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export interface PanelNavItem {
  label: string
  href: string
  icon: React.ComponentType
  exact?: boolean
}

export interface PanelUserInfo {
  nombre: string
  email: string
  roleLabel: string
}

interface PanelShellProps {
  navItems: readonly PanelNavItem[]
  user: PanelUserInfo
  children: React.ReactNode
}

export function PanelShell({ navItems, user, children }: PanelShellProps) {
  const pathname = usePathname() ?? ""

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="px-4 py-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-base font-bold tracking-tight">SIGA-LT</span>
            <span className="text-xs text-muted-foreground">
              Centro Cultural Lucy Tejada
            </span>
          </div>
        </SidebarHeader>

        <SidebarSeparator />

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href)

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        href={item.href}
                        isActive={isActive}
                        tooltip={item.label}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarSeparator />

        <SidebarFooter className="p-3">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1 px-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium">
                  {user.nombre}
                </span>
                <Badge variant="secondary">{user.roleLabel}</Badge>
              </div>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </div>

            <LogoutButton className="w-full justify-start" />
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
          <SidebarTrigger aria-label="Alternar menú" />
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm font-medium text-muted-foreground">
            {user.roleLabel}
          </span>
        </header>
        <div className="flex-1">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
