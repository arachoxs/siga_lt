import Link from "next/link"
import { cn } from "cn"
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr"
import { SigaLogo } from "@/components/brand/siga-logo"
import { MatriculaWizard } from "@/components/matricula/matricula-wizard"
import { buttonVariants } from "@/components/ui/button.variants"

export default function MatriculaPage() {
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
            href="/"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <ArrowLeft data-icon="inline-start" />
            Volver al inicio
          </Link>
        </div>
      </header>

      <main className="container mx-auto flex max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Inscripción y matrícula en línea
          </h1>
          <p className="text-sm text-muted-foreground">
            Centro Cultural Lucy Tejada · Periodo 2026-2
          </p>
        </div>

        <MatriculaWizard />
      </main>
    </div>
  )
}
