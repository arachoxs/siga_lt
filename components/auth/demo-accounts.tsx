"use client"

import { useState } from "react"
import { CaretDown, CaretUp, Key } from "@phosphor-icons/react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface DemoAccount {
  rolLabel: string
  email: string
  password: string
}

const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    rolLabel: "Superadministrador",
    email: "superadmin@siga.edu.co",
    password: "SuperAdmin2026*!",
  },
  {
    rolLabel: "Administrativo",
    email: "admin@siga.edu.co",
    password: "Admin2026*!",
  },
  {
    rolLabel: "Educador",
    email: "educador@siga.edu.co",
    password: "Educador2026*!",
  },
  {
    rolLabel: "Estudiante",
    email: "estudiante@siga.edu.co",
    password: "Estudiante2026*!",
  },
]

function setNativeInputValue(input: HTMLInputElement, value: string) {
  const descriptor = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value"
  )
  descriptor?.set?.call(input, value)
  input.dispatchEvent(new Event("input", { bubbles: true }))
}

export function DemoAccounts() {
  const [isOpen, setIsOpen] = useState(false)

  function handleSelect(account: DemoAccount) {
    const emailInput = document.getElementById("email")
    const passwordInput = document.getElementById("password")

    if (emailInput instanceof HTMLInputElement) {
      setNativeInputValue(emailInput, account.email)
    }
    if (passwordInput instanceof HTMLInputElement) {
      setNativeInputValue(passwordInput, account.password)
    }

    toast.success(`Credenciales de ${account.rolLabel} cargadas`)
  }

  return (
    <Card size="sm" className="w-full max-w-md shadow-sm">
      <CardHeader>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full justify-between"
          aria-expanded={isOpen}
          onPress={() => setIsOpen((prev) => !prev)}
        >
          <span className="flex items-center gap-2">
            <Key />
            Accesos de prueba
          </span>
          {isOpen ? (
            <CaretUp data-icon="inline-end" />
          ) : (
            <CaretDown data-icon="inline-end" />
          )}
        </Button>
      </CardHeader>

      {isOpen && (
        <CardContent className="flex flex-col gap-2 pt-0">
          <Separator />
          <div className="flex flex-col gap-2 pt-1">
            {DEMO_ACCOUNTS.map((account) => (
              <div
                key={account.email}
                className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Badge variant="secondary">{account.rolLabel}</Badge>
                  <span className="truncate font-mono text-xs text-muted-foreground">
                    {account.email}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onPress={() => handleSelect(account)}
                >
                  Usar
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}
