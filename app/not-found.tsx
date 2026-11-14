import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button.variants";
import { House } from "@phosphor-icons/react/dist/ssr";
import { cn } from "cn";

export default function NotFound() {
  return (
    <main className="container mx-auto flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-md text-center shadow-sm border-border/80">
        <CardHeader className="flex flex-col items-center gap-3 pt-8 pb-4">
          <span className="font-mono text-7xl font-black tracking-tighter text-foreground/15 select-none sm:text-8xl">
            404
          </span>
          <CardTitle className="text-2xl font-bold tracking-tight sm:text-3xl">
            Página no encontrada
          </CardTitle>
          <CardDescription className="text-balance text-sm text-muted-foreground max-w-xs">
            El recurso o módulo al que intentas acceder no existe en la plataforma o ha cambiado de dirección.
          </CardDescription>
        </CardHeader>

        <CardFooter className="flex justify-center pb-8">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "default" }),
              "w-full sm:w-auto font-medium"
            )}
          >
            <House data-icon="inline-start" />
            Volver a la página principal
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
