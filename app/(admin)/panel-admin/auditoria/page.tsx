import { AuditoriaWorkspace } from "@/components/auditoria/auditoria-workspace";
import { listAuditoriaAction } from "@/features/auditoria/auditoria.actions";

export default async function AuditoriaAdminPage() {
  const res = await listAuditoriaAction({ pagina: 1, limite: 10 });
  const initialData = res.success ? res.data : undefined;

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Trazabilidad y Auditoría
          </h1>
        </div>
      </div>

      <AuditoriaWorkspace initialData={initialData} />
    </div>
  );
}
