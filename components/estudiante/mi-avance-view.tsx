import { CheckCircle, ClipboardText } from "@phosphor-icons/react/dist/ssr"
import {
  ASISTENCIA_MOCK,
  EVALUACIONES_MOCK,
  NIVEL_ETIQUETA_MAP,
  type NivelCualitativo,
} from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

function getNivelVariant(
  nivel: NivelCualitativo
): "default" | "secondary" | "outline" | "destructive" {
  if (nivel === 4) return "default"
  if (nivel === 3) return "secondary"
  if (nivel === 2) return "outline"
  return "destructive"
}

export function MiAvanceView() {
  const evaluaciones = EVALUACIONES_MOCK
  const registrosEstudiante = ASISTENCIA_MOCK.filter(
    (r) => r.estudianteId === "est-1"
  )
  const presentes = registrosEstudiante.filter(
    (r) => r.estado !== "Ausente"
  ).length
  const porcentajeAsistencia =
    registrosEstudiante.length > 0
      ? Math.round((presentes / registrosEstudiante.length) * 100)
      : 100

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">
          Mi Avance Formativo
        </h1>
        <p className="text-sm text-muted-foreground">
          Seguimiento cualitativo por indicadores y registro de asistencia.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Asistencia acumulada
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-3xl font-bold tracking-tight">
              {porcentajeAsistencia}%
            </p>
            <CheckCircle className="size-7 text-primary" weight="fill" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Indicadores evaluados
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-3xl font-bold tracking-tight">
              {evaluaciones.length}
            </p>
            <ClipboardText className="size-7 text-primary" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Evaluación cualitativa reciente</CardTitle>
          <CardDescription>
            Valoración emitida por {evaluaciones[0]?.educadorNombre ?? "Docente"}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {evaluaciones.map((ev) => (
            <div key={ev.id} className="flex flex-col gap-2 rounded-2xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">{ev.indicadorNombre}</h2>
                <Badge variant={getNivelVariant(ev.nivel)}>
                  {NIVEL_ETIQUETA_MAP[ev.nivel]}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {ev.observaciones}
              </p>
              <span className="text-xs text-muted-foreground">
                Registrada el {ev.fechaRegistro}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
