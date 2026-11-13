import { PersonalForm } from "@/components/personal/personal-form";
import { PersonalTable } from "@/components/personal/personal-table";
import { listPersonalAction } from "@/features/personal/personal.actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default async function PersonalAdminPage() {
  const res = await listPersonalAction({ pagina: 1, limite: 10 });
  const initialData = res.success ? res.data : undefined;

  return (
    <div className="container mx-auto max-w-5xl py-10 px-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Gestión de Personal
          </h1>
        </div>

        <DialogTrigger>
          <Button className="px-5 py-2 font-medium">Añadir personal</Button>

          <Dialog className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                Vincular nuevo colaborador
              </DialogTitle>
              <DialogDescription>
                Ingrese los datos personales y el rol para emitir
                la invitación por correo.
              </DialogDescription>
            </DialogHeader>

            <PersonalForm />
          </Dialog>
        </DialogTrigger>
      </div>

      <PersonalTable initialData={initialData} />
    </div>
  );
}
