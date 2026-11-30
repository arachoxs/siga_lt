import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { EvaluacionesView } from "./evaluaciones-view"

describe("EvaluacionesView", () => {
  it("asigna niveles cualitativos por indicador y registra observaciones", async () => {
    render(<EvaluacionesView />)

    expect(
      screen.getByText(/manejo del trazo y composición espacial/i)
    ).toBeInTheDocument()

    fireEvent.change(
      screen.getByLabelText(/nivel para manejo del trazo y composición espacial/i),
      { target: { value: "4" } }
    )
    fireEvent.change(screen.getByLabelText(/observaciones generales/i), {
      target: { value: "Excelente progreso técnico durante las prácticas del mes." },
    })
    fireEvent.click(screen.getByRole("button", { name: /guardar evaluación/i }))

    await waitFor(() => {
      expect(screen.getByText(/evaluación registrada/i)).toBeInTheDocument()
    })
  })
})
