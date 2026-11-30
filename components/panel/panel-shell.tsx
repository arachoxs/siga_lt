"use client"

import Link from "next/link"
import type * as React from "react"
import { usePathname } from "next/navigation"
import { cn } from "cn"
import { ArrowLeft } from "@phosphor-icons/react"
import { LogoutButton } from "@/components/auth/logout-button"
import { SigaLogo } from "@/components/brand/siga-logo"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button.variants"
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
  currentPath?: string
  children: React.ReactNode
}

export function PanelShell({
  navItems,
  user,
  currentPath,
  children,
}: PanelShellProps) {
  const nextPathname = usePathname()
  const pathname = currentPath ?? nextPathname ?? ""
  const isSubRoute = pathname.startsWith("/panel/")

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="flex h-14 shrink-0 flex-row items-center px-4 py-0">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 text-foreground transition-colors hover:text-primary"
          >
            <SigaLogo />
            <div className="flex min-w-0 flex-col">
              <span className="text-sm font-bold leading-tight tracking-tight">
                SIGA-LT
              </span>
              <span className="truncate text-[11px] leading-tight text-muted-foreground">
                Centro Cultural Lucy Tejada
              </span>
            </div>
          </Link>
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
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <SidebarTrigger aria-label="Alternar menú" />
            <Separator
              orientation="vertical"
              className="my-auto h-4 self-auto!"
            />
            <span className="text-sm font-medium text-muted-foreground">
              {user.roleLabel}
            </span>
          </div>

          {isSubRoute && (
            <Link
              href="/panel"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              <ArrowLeft data-icon="inline-start" />
              Volver
            </Link>
          )}
        </header>
        <div className="flex-1">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
