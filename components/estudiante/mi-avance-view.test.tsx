import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MiAvanceView } from "./mi-avance-view"

describe("MiAvanceView", () => {
  it("muestra niveles cualitativos por indicador, observaciones y asistencia", () => {
    render(<MiAvanceView />)

    expect(
      screen.getByText("Manejo del trazo y composición espacial")
    ).toBeInTheDocument()
    expect(screen.getAllByText("Superior").length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText("Alto")).toBeInTheDocument()
    expect(
      screen.getByText(/logra encuadres equilibrados/i)
    ).toBeInTheDocument()
    expect(screen.getByText("100%")).toBeInTheDocument()
  })
})
