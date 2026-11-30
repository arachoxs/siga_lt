import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { DashboardsView } from "./dashboards-view"

describe("DashboardsView", () => {
  it("renderiza los 6 tableros analíticos y actualiza métricas al cambiar el periodo", () => {
    render(<DashboardsView />)

    expect(screen.getByText("208")).toBeInTheDocument()
    expect(screen.getByText(/matrícula por género y edad/i)).toBeInTheDocument()
    expect(screen.getByText(/distribución geográfica/i)).toBeInTheDocument()
    expect(screen.getByText(/ocupación por programa/i)).toBeInTheDocument()
    expect(screen.getByText(/asistencia mensual/i)).toBeInTheDocument()
    expect(screen.getByText(/desempeño cualitativo/i)).toBeInTheDocument()
    expect(screen.getByText(/deserción comparativa/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/periodo académico/i), {
      target: { value: "2026-1" },
    })

    expect(screen.getByText("186")).toBeInTheDocument()
  })
})
