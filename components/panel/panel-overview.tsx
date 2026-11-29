import Link from "next/link"
import type * as React from "react"
import { cn } from "cn"
import { ArrowRight } from "@phosphor-icons/react/dist/ssr"
import { buttonVariants } from "@/components/ui/button.variants"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export interface PanelOverviewModule {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface PanelOverviewProps {
  nombre: string
  sectionTitle?: string
  modules?: readonly PanelOverviewModule[]
}

export function PanelOverview({
  nombre,
  sectionTitle,
  modules = [],
}: PanelOverviewProps) {
  return (
    <div className="container mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">
        Bienvenido, {nombre}
      </h1>

      {modules.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon
            return (
              <Card key={mod.href} size="sm">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle>{mod.title}</CardTitle>
                  <Icon className="text-muted-foreground" />
                </CardHeader>
                <CardFooter>
                  <Link
                    href={mod.href}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" })
                    )}
                  >
                    Abrir
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      ) : (
        sectionTitle && (
          <Card size="sm">
            <CardHeader>
              <CardTitle>{sectionTitle}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Centro Cultural Lucy Tejada
            </CardContent>
          </Card>
        )
      )}
    </div>
  )
}
