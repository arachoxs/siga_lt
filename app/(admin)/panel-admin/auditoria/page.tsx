import { AuditoriaTable } from "@/components/auditoria/auditoria-table";

export default function AuditoriaAdminPage() {
  return (
    <div className="container mx-auto max-w-6xl py-10 px-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Trazabilidad y Auditoría
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Historial inmutable de eventos de creación y modificación de datos en la plataforma.
          </p>
        </div>
      </div>

      <AuditoriaTable />
    </div>
  );
}
