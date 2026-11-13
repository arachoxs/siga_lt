"use client";

import { Label } from "@/components/ui/label";
import { GraduationCap, ShieldCheck } from "@phosphor-icons/react";

interface PersonalRoleSelectorProps {
  value: "EDUCADOR" | "ADMINISTRATIVO";
  onChange: (role: "EDUCADOR" | "ADMINISTRATIVO") => void;
}

export function PersonalRoleSelector({ value, onChange }: PersonalRoleSelectorProps) {
  return (
    <div className="space-y-3">
      <Label className="text-sm font-semibold text-foreground">
        Rol del colaborador en la institución
      </Label>
      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        role="radiogroup"
        aria-label="Rol del colaborador"
      >
        <label
          htmlFor="rol-educador"
          className={`flex items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
            value === "EDUCADOR"
              ? "border-primary shadow-xs"
              : "border-border/60 hover:border-border hover:bg-muted/30"
          }`}
        >
          <input
            type="radio"
            id="rol-educador"
            name="rol"
            value="EDUCADOR"
            checked={value === "EDUCADOR"}
            onChange={() => onChange("EDUCADOR")}
            className="sr-only"
          />
          <GraduationCap className="h-5 w-5 text-black dark:text-white" />
          <span className="font-medium text-sm text-foreground">Educador</span>
        </label>

        <label
          htmlFor="rol-administrativo"
          className={`flex items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
            value === "ADMINISTRATIVO"
              ? "border-primary shadow-xs"
              : "border-border/60 hover:border-border hover:bg-muted/30"
          }`}
        >
          <input
            type="radio"
            id="rol-administrativo"
            name="rol"
            value="ADMINISTRATIVO"
            checked={value === "ADMINISTRATIVO"}
            onChange={() => onChange("ADMINISTRATIVO")}
            className="sr-only"
          />
          <ShieldCheck className="h-5 w-5 text-black dark:text-white" />
          <span className="font-medium text-sm text-foreground">Administrativo</span>
        </label>
      </div>
    </div>
  );
}
