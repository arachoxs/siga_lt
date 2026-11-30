import Image from "next/image"
import Link from "next/link"
import type * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export interface PanelOverviewModule {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  imageSrc?: string
  imageAlt?: string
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
              <Link
                key={mod.href}
                href={mod.href}
                className="group block rounded-4xl outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Card
                  size="sm"
                  className="h-full transition-[transform,background-color,box-shadow] duration-200 group-hover:-translate-y-0.5 group-hover:bg-primary/5 group-hover:ring-primary"
                >
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    <CardTitle className="transition-colors duration-200 group-hover:text-primary">
                      {mod.title}
                    </CardTitle>
                    <Icon className="text-muted-foreground transition-colors duration-200 group-hover:text-primary" />
                  </CardHeader>
                  {mod.imageSrc && (
                    <CardContent>
                      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-muted">
                        <Image
                          src={mod.imageSrc}
                          alt={mod.imageAlt ?? mod.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    </CardContent>
                  )}
                </Card>
              </Link>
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
