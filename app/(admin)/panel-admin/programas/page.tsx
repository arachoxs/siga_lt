import { ProgramasForm } from "@/components/programas/programas-form"

export default function ProgramasAdminPage() {
  return (
    <div className="container mx-auto max-w-6xl py-8 px-4 sm:px-6">
      <div className="flex flex-col gap-1 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Oferta Académica: Programas Formativos
        </h1>
        <p className="text-sm text-muted-foreground">
          Registro y configuración de nuevos programas institucionales y sus requisitos de ingreso.
        </p>
      </div>

      <div className="flex justify-center">
        <ProgramasForm />
      </div>
    </div>
  )
}
