import Image from "next/image"
import Link from "next/link"
import { cn } from "cn"
import { ArrowRight, MapPin, SignIn } from "@phosphor-icons/react/dist/ssr"
import { LogoutButton } from "@/components/auth/logout-button"
import { SigaLogo } from "@/components/brand/siga-logo"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button.variants"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { PROGRAMAS_CULTURALES } from "@/lib/data/programas-culturales"

export interface LandingUserInfo {
  nombre: string
  roleLabel: string
}

interface LandingPageProps {
  user: LandingUserInfo | null
}

export function LandingPage({ user }: LandingPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-foreground transition-colors hover:text-primary"
            >
              <SigaLogo />
              <span className="text-lg font-bold tracking-tight">SIGA-LT</span>
            </Link>
            <Separator orientation="vertical" className="my-auto hidden h-4 self-auto! sm:block" />
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Centro Cultural Lucy Tejada
            </span>
          </div>

          <nav className="flex items-center gap-2">
            {user ? (
              <>
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  {user.roleLabel}
                </Badge>
                <Link
                  href="/panel"
                  className={cn(
                    buttonVariants({ variant: "default", size: "sm" }),
                    "font-medium"
                  )}
                >
                  Ir al panel
                  <ArrowRight data-icon="inline-end" />
                </Link>
                <LogoutButton variant="outline" size="sm" />
              </>
            ) : (
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "default", size: "sm" }),
                  "font-medium"
                )}
              >
                <SignIn data-icon="inline-start" />
                Iniciar sesión
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-12 py-8 sm:py-12">
        <section className="container mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-6">
              <Badge variant="secondary">Pereira, Risaralda</Badge>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                Formación artística y cultural para toda la ciudad
              </h1>

              <p className="text-base leading-relaxed text-muted-foreground">
                Explora los siete programas formativos del Centro Cultural Lucy
                Tejada, consulta la disponibilidad de cupos y accede a tu
                seguimiento académico en línea.
              </p>

              {!user ? (
                <div className="pt-2">
                  <Link
                    href="/matricula"
                    className={cn(
                      buttonVariants({ variant: "default", size: "lg" }),
                      "font-medium"
                    )}
                  >
                    Inscribirme en línea
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-4xl border bg-muted shadow-md">
                <Image
                  src="/images/hero-cultura.jpg"
                  alt="Fachada del Centro Cultural Lucy Tejada en Pereira"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section
          id="programas"
          className="container mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6"
        >
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Programas disponibles
            </h2>
            <p className="text-sm text-muted-foreground">
              Siete escuelas formativas abiertas para niños, jóvenes y adultos.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMAS_CULTURALES.map((programa) => (
              <Card key={programa.id} size="sm" className="justify-between">
                <CardHeader>
                  <CardTitle>
                    <h3>{programa.nombre}</h3>
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col gap-3">
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-muted">
                    <Image
                      src={programa.imagenSrc}
                      alt={programa.imagenAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <CardDescription>{programa.descripcion}</CardDescription>
                </CardContent>

                <CardFooter className="flex items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                  <span>{programa.rangoEdad}</span>
                  <Badge variant="secondary">
                    {programa.cuposDisponibles} cupos disponibles
                  </Badge>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted/30 py-6">
        <div className="container mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:px-6">
          <div className="flex items-center gap-2">
            <MapPin />
            <span>Centro Cultural Lucy Tejada · Pereira, Risaralda</span>
          </div>
          <Link href="/privacidad" className="hover:text-primary hover:underline">
            Tratamiento de datos
          </Link>
        </div>
      </footer>
    </div>
  )
}
