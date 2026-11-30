import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { GruposManager } from "./grupos-manager"

describe("GruposManager", () => {
  it("lista los grupos con salón, horario, cupos y educador asignado", () => {
    render(<GruposManager />)

    expect(screen.getByText("AV-2026-A")).toBeInTheDocument()
    expect(screen.getByText("Taller de Dibujo y Grabado Juvenil")).toBeInTheDocument()
    expect(screen.getAllByText(/Taller 204/i).length).toBeGreaterThanOrEqual(1)
    expect(
      screen.getAllByText("Camila Andrea Morales Giraldo").length
    ).toBeGreaterThanOrEqual(1)
  })

  it("permite crear un nuevo grupo con horario, salón y cupo máximo", async () => {
    render(<GruposManager />)

    fireEvent.click(screen.getByRole("button", { name: /nuevo grupo/i }))

    fireEvent.change(screen.getByLabelText(/código del grupo/i), {
      target: { value: "CO-2026-B" },
    })
    fireEvent.change(screen.getByLabelText(/nombre del grupo/i), {
      target: { value: "Coro Juvenil Vespertino" },
    })
    fireEvent.change(screen.getByLabelText(/programa/i), {
      target: { value: "coros" },
    })
    fireEvent.change(screen.getByLabelText(/salón/i), {
      target: { value: "Sala Coral 306" },
    })
    fireEvent.change(screen.getByLabelText(/horario/i), {
      target: { value: "Martes · 5:00 p. m. - 7:00 p. m." },
    })
    fireEvent.change(screen.getByLabelText(/cupo máximo/i), {
      target: { value: "24" },
    })

    fireEvent.click(screen.getByRole("button", { name: /guardar grupo/i }))

    await waitFor(() => {
      expect(screen.getByText("CO-2026-B")).toBeInTheDocument()
      expect(screen.getByText("Coro Juvenil Vespertino")).toBeInTheDocument()
    })
  })

  it("permite asignar o cambiar el educador responsable de un grupo", async () => {
    render(<GruposManager />)

    const botonesAsignar = screen.getAllByRole("button", {
      name: /asignar educador/i,
    })
    fireEvent.click(botonesAsignar[0])

    fireEvent.change(screen.getByLabelText(/educador responsable/i), {
      target: { value: "edu-3" },
    })
    fireEvent.click(screen.getByRole("button", { name: /confirmar asignación/i }))

    await waitFor(() => {
      expect(screen.getAllByText("Valeria Ospina Gómez").length).toBeGreaterThanOrEqual(2)
    })
  })
})
