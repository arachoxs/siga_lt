"use client"

import * as React from "react"
import {
  ANALITICA_PERIODOS_MOCK,
  PROGRAMAS_CATALOGO_MOCK,
} from "@/lib/mocks/siga-mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { NativeSelect } from "@/components/ui/native-select"
import { BarraMetricasCard } from "./dashboards-charts"

export function DashboardsView() {
  const [periodo, setPeriodo] = React.useState("2026-2")
  const data = ANALITICA_PERIODOS_MOCK[periodo] ?? ANALITICA_PERIODOS_MOCK["2026-2"]

  const ocupacionProgramas = PROGRAMAS_CATALOGO_MOCK.map((p) => ({
    etiqueta: p.nombre,
    valor: Math.round(((p.cupoTotal - p.cuposDisponibles) / p.cupoTotal) * 100),
    sufijo: "%",
  }))

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Tableros Analíticos
          </h1>
        </div>
        <div className="w-full sm:w-52">
          <NativeSelect
            aria-label="Periodo académico"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
          >
            <option value="2026-2">Periodo 2026-2</option>
            <option value="2026-1">Periodo 2026-1</option>
          </NativeSelect>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total matriculados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight">
              {data.totalMatriculados}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Asistencia promedio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight">
              {data.tasaAsistenciaGlobal}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Tasa de deserción
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight">
                {data.tasaDesercion}%
              </p>
              <span className="text-xs text-muted-foreground">
                {data.variacionDesercion}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Matrícula por género y edad</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-muted-foreground">
                Género
              </span>
              {data.porGenero.map((item) => (
                <div
                  key={item.etiqueta}
                  className="flex items-center justify-between rounded-xl bg-muted/40 px-3 py-2 text-xs"
                >
                  <span className="font-medium">{item.etiqueta}</span>
                  <span>{item.valor}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-muted-foreground">
                Rango de edad
              </span>
              {data.porRangoEdad.map((item) => (
                <div
                  key={item.etiqueta}
                  className="flex items-center justify-between rounded-xl bg-muted/40 px-3 py-2 text-xs"
                >
                  <span className="font-medium">{item.etiqueta}</span>
                  <span>{item.valor}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <BarraMetricasCard
          titulo="Distribución geográfica"
          subtitulo="Municipios y sectores con mayor cobertura"
          datos={data.porZonaGeografica.map((z) => ({
            etiqueta: z.zona,
            valor: z.estudiantes,
          }))}
          colorClassName="bg-chart-2"
        />

        <BarraMetricasCard
          titulo="Ocupación por programa"
          subtitulo="Porcentaje de cupos asignados"
          datos={ocupacionProgramas}
          maxValor={100}
          colorClassName="bg-primary"
        />

        <BarraMetricasCard
          titulo="Asistencia mensual"
          subtitulo="Promedio registrado en sesiones"
          datos={data.asistenciaMensual.map((m) => ({
            etiqueta: m.mes,
            valor: m.porcentaje,
            sufijo: "%",
          }))}
          maxValor={100}
          colorClassName="bg-chart-3"
        />

        <BarraMetricasCard
          titulo="Desempeño cualitativo"
          subtitulo="Distribución de valoraciones"
          datos={data.desempenoCualitativo.map((d) => ({
            etiqueta: d.nivel,
            valor: d.cantidad,
          }))}
          colorClassName="bg-chart-4"
        />

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Deserción comparativa</CardTitle>
            <p className="text-xs text-muted-foreground">
              Porcentaje actual frente al periodo anterior
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5 text-xs">
            {data.desercionComparativa.map((item) => (
              <div
                key={item.programa}
                className="flex items-center justify-between rounded-xl border px-3 py-2"
              >
                <span className="font-medium">{item.programa}</span>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground">
                    Ant: {item.anterior}%
                  </span>
                  <span className="font-semibold text-primary">
                    Actual: {item.actual}%
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
