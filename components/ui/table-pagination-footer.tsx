import { Button } from "@/components/ui/button";
import { CardFooter } from "@/components/ui/card";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

interface TablePaginationFooterProps {
  pagina: number;
  totalPaginas: number;
  isPending?: boolean;
  onPaginaChange: (nuevaPagina: number) => void;
}

export function TablePaginationFooter({
  pagina,
  totalPaginas,
  isPending = false,
  onPaginaChange,
}: TablePaginationFooterProps) {
  return (
    <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t pt-2!">
      <div className="text-xs text-muted-foreground">
        Página <span className="font-medium text-foreground">{pagina}</span> de{" "}
        <span className="font-medium text-foreground">{totalPaginas}</span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          isDisabled={pagina <= 1 || isPending}
          onClick={() => onPaginaChange(pagina - 1)}>
          <CaretLeft data-icon="inline-start" />
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          isDisabled={pagina >= totalPaginas || isPending}
          onClick={() => onPaginaChange(pagina + 1)}>
          Siguiente
          <CaretRight data-icon="inline-end" />
        </Button>
      </div>
    </CardFooter>
  );
}
