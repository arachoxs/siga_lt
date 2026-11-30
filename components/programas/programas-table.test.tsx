import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { ProgramasTable } from "./programas-table"

describe("ProgramasTable", () => {
  it("muestra el catálogo de programas formativos con edades y cupos", () => {
    render(<ProgramasTable />)

    expect(screen.getByText("Laboratorio de Artes Visuales")).toBeInTheDocument()
    expect(screen.getByText("Danza")).toBeInTheDocument()
    expect(screen.getByText("Coros")).toBeInTheDocument()
    expect(screen.getByText("8 - 60 años")).toBeInTheDocument()
  })

  it("permite filtrar programas por nombre", () => {
    render(<ProgramasTable />)

    fireEvent.change(screen.getByPlaceholderText(/buscar programa/i), {
      target: { value: "Teatro" },
    })

    expect(screen.getByText("Teatro")).toBeInTheDocument()
    expect(screen.queryByText("Coros")).not.toBeInTheDocument()
  })

  it("permite gestionar los indicadores cualitativos de evaluación de un programa", async () => {
    render(<ProgramasTable />)

    const botonesIndicadores = screen.getAllByRole("button", {
      name: /indicadores/i,
    })
    fireEvent.click(botonesIndicadores[0])

    await waitFor(() => {
      expect(
        screen.getByText(/manejo del trazo y composición espacial/i)
      ).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText(/nombre del indicador/i), {
      target: { value: "Lectura visual y boceto al natural" },
    })
    fireEvent.change(screen.getByLabelText(/descripción del indicador/i), {
      target: { value: "Representa volumen mediante sombreado y proporción." },
    })
    fireEvent.click(screen.getByRole("button", { name: /agregar indicador/i }))

    await waitFor(() => {
      expect(
        screen.getByText("Lectura visual y boceto al natural")
      ).toBeInTheDocument()
    })
  })
})
