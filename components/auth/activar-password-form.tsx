"use client";

import { useState } from "react";
import { activarPasswordSchema } from "@/features/auth/auth.schemas";
import { activarPasswordAction } from "@/features/auth/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldGroup, Field, FieldError } from "@/components/ui/field";
import { Eye, EyeSlash, CheckCircle, Circle } from "@phosphor-icons/react";

export function ActivarPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmacionPassword, setConfirmacionPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  // Reglas de validación para el checklist en tiempo real
  const requisitos = [
    { id: "longitud", label: "Mínimo 8 caracteres", cumplido: password.length >= 8 },
    { id: "mayuscula", label: "Una letra mayúscula", cumplido: /[A-Z]/.test(password) },
    { id: "minuscula", label: "Una letra minúscula", cumplido: /[a-z]/.test(password) },
    { id: "numero", label: "Un número (0-9)", cumplido: /[0-9]/.test(password) },
    { id: "especial", label: "Un carácter especial (!@#$%...)", cumplido: /[^A-Za-z0-9]/.test(password) },
  ];

  // Validación en tiempo real basada en el esquema Zod
  function validateRealTime(
    newPass: string,
    newConfirm: string,
    fieldToValidate?: "password" | "confirmacionPassword",
    trigger: "change" | "blur" = "change"
  ) {
    const result = activarPasswordSchema.safeParse({
      password: newPass,
      confirmacionPassword: newConfirm,
    });

    const issues = !result.success ? result.error.flatten().fieldErrors : {};

    setFieldErrors((prev) => {
      const updated = { ...prev };

      // 1. Validar y limpiar error de contraseña
      if (!issues.password) {
        delete updated.password;
      } else if (prev.password || (trigger === "blur" && fieldToValidate === "password" && newPass.length > 0)) {
        updated.password = issues.password;
      }

      // 2. Validar y limpiar error de confirmación de contraseña
      if (!issues.confirmacionPassword) {
        delete updated.confirmacionPassword;
      } else {
        const shouldShowMismatch =
          prev.confirmacionPassword ||
          (trigger === "blur" && fieldToValidate === "confirmacionPassword") ||
          (trigger === "change" && newConfirm.length > 0 && newPass.length > 0 && newConfirm.length >= newPass.length);

        if (shouldShowMismatch) {
          updated.confirmacionPassword = issues.confirmacionPassword;
        }
      }

      return updated;
    });
  }

  function handlePasswordChange(val: string) {
    setPassword(val);
    if (serverError) setServerError(null);
    validateRealTime(val, confirmacionPassword, "password", "change");
  }

  function handleConfirmChange(val: string) {
    setConfirmacionPassword(val);
    if (serverError) setServerError(null);
    validateRealTime(password, val, "confirmacionPassword", "change");
  }

  function handleBlur(field: "password" | "confirmacionPassword") {
    validateRealTime(password, confirmacionPassword, field, "blur");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const formData = new FormData();
    formData.append("password", password);
    formData.append("confirmacionPassword", confirmacionPassword);

    const rawData = { password, confirmacionPassword };
    const result = activarPasswordSchema.safeParse(rawData);

    if (!result.success) {
      setFieldErrors(result.error.flatten().fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsPending(true);

    try {
      const response = await activarPasswordAction(formData);
      if (response && !response.success) {
        setServerError(response.error);
        if (response.fieldErrors) {
          setFieldErrors(response.fieldErrors);
        }
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Activar Cuenta
        </CardTitle>
        <CardDescription className="text-sm">
          Cree una contraseña segura para acceder a la plataforma institucional
          del Centro Cultural Lucy Tejada.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="flex flex-col gap-5">
          {serverError && (
            <div
              role="alert"
              className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive font-medium border border-destructive/20">
              {serverError}
            </div>
          )}

          <FieldGroup className="gap-4">
            <Field data-invalid={!!fieldErrors.password}>
              <Label htmlFor="password">Nueva contraseña</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  onBlur={() => handleBlur("password")}
                  className="pr-10"
                  aria-invalid={!!fieldErrors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && (
                <FieldError>{fieldErrors.password[0]}</FieldError>
              )}
            </Field>

            <Field data-invalid={!!fieldErrors.confirmacionPassword}>
              <Label htmlFor="confirmacionPassword">Confirmar contraseña</Label>
              <div className="relative">
                <Input
                  id="confirmacionPassword"
                  name="confirmacionPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmacionPassword}
                  onChange={(e) => handleConfirmChange(e.target.value)}
                  onBlur={() => handleBlur("confirmacionPassword")}
                  className="pr-10"
                  aria-invalid={!!fieldErrors.confirmacionPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? "Ocultar confirmación de contraseña" : "Mostrar confirmación de contraseña"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showConfirm ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.confirmacionPassword && (
                <FieldError>{fieldErrors.confirmacionPassword[0]}</FieldError>
              )}
            </Field>
          </FieldGroup>

          {/* Checklist visual de requisitos */}
          <div className="rounded-lg border bg-muted/30 p-3.5 flex flex-col gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Requisitos de seguridad:
            </span>
            <div className="flex flex-col gap-1.5">
              {requisitos.map((req) => (
                <div key={req.id} className="flex items-center gap-2 text-xs">
                  {req.cumplido ? (
                    <CheckCircle className="text-primary size-4" weight="fill" />
                  ) : (
                    <Circle className="text-muted-foreground size-4" />
                  )}
                  <span
                    className={
                      req.cumplido
                        ? "text-foreground font-medium"
                        : "text-muted-foreground"
                    }>
                    {req.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full mt-2"
            isDisabled={isPending}>
            {isPending ? "Activando cuenta..." : "Activar cuenta"}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}
