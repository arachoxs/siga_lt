import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { AsistenciaView } from "./asistencia-view"

describe("AsistenciaView", () => {
  it("registra asistencia, permite nueva sesión y actualiza el consolidado", async () => {
    render(<AsistenciaView />)

    expect(screen.getByText("Sofía Castañeda Ríos")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /registrar sesión/i }))

    fireEvent.change(screen.getByLabelText(/tema de la clase/i), {
      target: { value: "Estudio de sombreado en tinta china" },
    })
    fireEvent.click(screen.getByRole("button", { name: /crear clase/i }))

    await waitFor(() => {
      expect(
        screen.getAllByText(/estudio de sombreado en tinta china/i).length
      ).toBeGreaterThanOrEqual(1)
    })

    fireEvent.change(screen.getByLabelText(/asistencia de sofía castañeda ríos/i), {
      target: { value: "Justificada" },
    })
    fireEvent.change(screen.getByLabelText(/observación de asistencia/i), {
      target: { value: "Incapacidad médica presentada" },
    })
    fireEvent.click(screen.getByRole("button", { name: /guardar asistencia/i }))

    await waitFor(() => {
      expect(screen.getByText(/asistencia guardada/i)).toBeInTheDocument()
    })
  })
})
