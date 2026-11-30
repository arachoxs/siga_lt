import Link from "next/link"
import { cn } from "cn"
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr"
import { DemoAccounts } from "@/components/auth/demo-accounts"
import { LoginForm } from "@/components/auth/login-form"
import { buttonVariants } from "@/components/ui/button.variants"

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-muted/30 p-4">
      <LoginForm />
      <DemoAccounts />
      <Link
        href="/"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
      >
        <ArrowLeft data-icon="inline-start" />
        Volver al inicio
      </Link>
    </main>
  )
}
