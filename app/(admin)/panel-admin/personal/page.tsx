import { PersonalForm } from "@/components/personal/personal-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function PersonalAdminPage() {
  return (
    <div className="container mx-auto max-w-5xl py-10 px-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Personal</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Administración y vinculación de educadores y personal administrativo del Centro Cultural Lucy Tejada.
          </p>
        </div>

        <DialogTrigger>
          <Button className="px-5 py-2 font-medium">
            Añadir personal
          </Button>

          <Dialog className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Vincular nuevo colaborador</DialogTitle>
              <DialogDescription>
                Ingrese los datos personales y el rol institucional para emitir la invitación por correo.
              </DialogDescription>
            </DialogHeader>

            <PersonalForm />
          </Dialog>
        </DialogTrigger>
      </div>

      <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 p-12 text-center text-muted-foreground">
        <p className="text-base font-medium">Lista de personal</p>
        <p className="text-sm mt-1">
          Aquí se mostrará la tabla con los colaboradores activos y las opciones de gestión.
        </p>
      </div>
    </div>
  );
}
