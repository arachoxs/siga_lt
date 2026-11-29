"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GraduationCap } from "@phosphor-icons/react";

export function ProgramasTable() {
  return (
    <Card className="w-full overflow-hidden gap-0 py-0 shadow-sm border border-border">
      <CardHeader className="py-4 px-6 border-b">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle>Programas Registrados</CardTitle>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <div className="rounded-full bg-muted/50 p-3 mb-3 text-muted-foreground">
            <GraduationCap className="size-8" />
          </div>
          <h3 className="text-base font-medium text-foreground">
            No hay programas registrados
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            Actualmente no existen programas formativos registrados en la oferta académica.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
