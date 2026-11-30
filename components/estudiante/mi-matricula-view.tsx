import {
  CalendarBlank,
  ChalkboardTeacher,
  EnvelopeSimple,
  MapPin,
} from "@phosphor-icons/react/dist/ssr"
import {
  ESTUDIANTES_MATRICULADOS_MOCK,
  GRUPOS_MOCK,
  NOTIFICACIONES_ESTUDIANTE_MOCK,
} from "@/lib/mocks/siga-mock-data"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export function MiMatriculaView() {
  const estudiante = ESTUDIANTES_MATRICULADOS_MOCK[0]
  const grupo =
    GRUPOS_MOCK.find((g) => g.id === estudiante.grupoId) ?? GRUPOS_MOCK[0]

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Mi Matrícula</h1>
        <p className="text-sm text-muted-foreground">
          Inscripción académica vigente · Periodo {estudiante.periodo}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>{estudiante.programaNombre}</CardTitle>
              <CardDescription>
                {grupo.codigo} · {grupo.nombre}
              </CardDescription>
            </div>
            <Badge variant="secondary">{estudiante.estadoMatricula}</Badge>
          </CardHeader>

          <CardContent className="flex flex-col gap-4 text-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-2xl border p-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Salón</p>
                  <p className="font-medium">{grupo.salon}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl border p-3">
                <CalendarBlank className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Horario</p>
                  <p className="font-medium">{grupo.horario}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl border p-3 sm:col-span-2">
                <ChalkboardTeacher className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Educador responsable
                  </p>
                  <p className="font-medium">{grupo.educadorNombre}</p>
                </div>
              </div>
            </div>

            {estudiante.acudienteNombre ? (
              <>
                <Separator />
                <div className="text-xs text-muted-foreground">
                  Representante legal registrado:{" "}
                  <strong className="text-foreground">
                    {estudiante.acudienteNombre}
                  </strong>{" "}
                  · Tel. {estudiante.acudienteTelefono}
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <EnvelopeSimple className="size-4 text-primary" />
              Notificaciones recibidas
            </CardTitle>
            <CardDescription>
              Correos enviados a {estudiante.correo}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {NOTIFICACIONES_ESTUDIANTE_MOCK.map((noti) => (
              <div
                key={noti.id}
                className="flex flex-col gap-1 rounded-2xl border p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">{noti.tipo}</Badge>
                  <span className="text-muted-foreground">{noti.fecha}</span>
                </div>
                <p className="font-medium text-foreground">{noti.asunto}</p>
                <p className="text-muted-foreground">{noti.resumen}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
