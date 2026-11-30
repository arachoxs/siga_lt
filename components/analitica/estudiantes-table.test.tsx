import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { EstudiantesTable } from "./estudiantes-table"

describe("EstudiantesTable", () => {
  it("filtra estudiantes por programa, género, ciudad, barrio y dirección combinados", () => {
    render(<EstudiantesTable />)

    expect(screen.getByText("Sofía Castañeda Ríos")).toBeInTheDocument()
    expect(screen.getByText("Isabella Marín Loaiza")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/filtrar por género/i), {
      target: { value: "Femenino" },
    })
    fireEvent.change(screen.getByLabelText(/filtrar por ciudad/i), {
      target: { value: "Dosquebradas" },
    })

    expect(screen.queryByText("Sofía Castañeda Ríos")).not.toBeInTheDocument()
    expect(screen.getByText("Isabella Marín Loaiza")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/filtrar por ciudad/i), {
      target: { value: "todos" },
    })
    fireEvent.change(screen.getByLabelText(/filtrar por género/i), {
      target: { value: "todos" },
    })
    fireEvent.change(screen.getByLabelText(/buscar por barrio o dirección/i), {
      target: { value: "Álamos" },
    })

    expect(screen.getByText("Sofía Castañeda Ríos")).toBeInTheDocument()
    expect(screen.queryByText("Mateo Buitrago Herrera")).not.toBeInTheDocument()
  })

  it("dispone exportación real en CSV, Excel y PDF", () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {})
    render(<EstudiantesTable />)

    expect(screen.getByRole("button", { name: /exportar csv/i })).toBeEnabled()
    expect(screen.getByRole("button", { name: /exportar excel/i })).toBeEnabled()

    fireEvent.click(screen.getByRole("button", { name: /exportar pdf/i }))
    expect(printSpy).toHaveBeenCalledTimes(1)
    printSpy.mockRestore()
  })
})
