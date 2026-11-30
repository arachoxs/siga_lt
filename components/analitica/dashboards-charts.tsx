import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export interface BarraDato {
  etiqueta: string
  valor: number
  sufijo?: string
}

interface BarraMetricasCardProps {
  titulo: string
  subtitulo?: string
  datos: readonly BarraDato[]
  maxValor?: number
  colorClassName?: string
}

export function BarraMetricasCard({
  titulo,
  subtitulo,
  datos,
  maxValor,
  colorClassName = "bg-primary",
}: BarraMetricasCardProps) {
  const techo =
    maxValor ?? Math.max(1, ...datos.map((d) => d.valor))

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{titulo}</CardTitle>
        {subtitulo ? (
          <p className="text-xs text-muted-foreground">{subtitulo}</p>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {datos.map((item) => {
          const porcentaje = Math.min(100, Math.round((item.valor / techo) * 100))
          return (
            <div key={item.etiqueta} className="flex flex-col gap-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{item.etiqueta}</span>
                <span className="shrink-0 text-muted-foreground">
                  {item.valor}
                  {item.sufijo ?? ""}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${colorClassName}`}
                  style={{ width: `${porcentaje}%` }}
                />
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
