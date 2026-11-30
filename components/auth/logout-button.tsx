"use client"

import { useTransition } from "react"
import { SignOut } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { logoutAction } from "@/features/auth/auth.actions"

interface LogoutButtonProps {
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"
  size?: "default" | "xs" | "sm" | "lg"
  className?: string
}

export function LogoutButton({
  variant = "outline",
  size = "sm",
  className,
}: LogoutButtonProps) {
  const [isPending, startTransition] = useTransition()

  function handleLogout() {
    startTransition(async () => {
      await logoutAction()
    })
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      isDisabled={isPending}
      onPress={handleLogout}
    >
      <SignOut data-icon="inline-start" />
      {isPending ? "Saliendo..." : "Cerrar sesión"}
    </Button>
  )
}
