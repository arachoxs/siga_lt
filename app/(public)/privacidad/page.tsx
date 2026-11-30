import Link from "next/link"
import { cn } from "cn"
import { ArrowLeft, ShieldCheck } from "@phosphor-icons/react/dist/ssr"
import { SigaLogo } from "@/components/brand/siga-logo"
import { buttonVariants } from "@/components/ui/button.variants"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default function PrivacidadPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-foreground transition-colors hover:text-primary"
          >
            <SigaLogo />
            <span className="text-lg font-bold tracking-tight">SIGA-LT</span>
          </Link>
          <Link
            href="/matricula"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <ArrowLeft data-icon="inline-start" />
            Volver a inscripción
          </Link>
        </div>
      </header>

      <main className="container mx-auto flex max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Tratamiento de Datos Personales
            </h1>
            <p className="text-sm text-muted-foreground">
              Centro Cultural Lucy Tejada · Pereira, Risaralda
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Política de Privacidad y Protección de Datos</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5 text-sm leading-relaxed text-muted-foreground">
            <section className="flex flex-col gap-1.5">
              <h2 className="font-semibold text-foreground">
                1. Marco normativo y finalidad
              </h2>
              <p>
                En cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013,
                los datos personales suministrados en SIGA-LT son tratados
                exclusivamente para gestionar la inscripción, matrícula,
                asignación de grupos, seguimiento de asistencia, evaluación
                cualitativa y comunicaciones académicas del Centro Cultural Lucy
                Tejada.
              </p>
            </section>

            <Separator />

            <section className="flex flex-col gap-1.5">
              <h2 className="font-semibold text-foreground">
                2. Protección reforzada a niños, niñas y adolescentes
              </h2>
              <p>
                Cuando el aspirante sea menor de 18 años, el registro exige de
                manera obligatoria los datos de identificación y contacto de su
                representante legal o acudiente, asegurando su autorización
                previa e informada para la vinculación cultural.
              </p>
            </section>

            <Separator />

            <section className="flex flex-col gap-1.5">
              <h2 className="font-semibold text-foreground">
                3. Derechos de los titulares
              </h2>
              <p>
                Los titulares y acudientes pueden conocer, actualizar y
                rectificar su información de contacto desde su perfil en la
                plataforma o ante la coordinación académica del Centro Cultural
                Lucy Tejada.
              </p>
            </section>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
