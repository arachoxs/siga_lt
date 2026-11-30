import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MiMatriculaView } from "./mi-matricula-view"

describe("MiMatriculaView", () => {
  it("muestra matrícula vigente, horario, salón y bandeja de notificaciones", () => {
    render(<MiMatriculaView />)

    expect(screen.getByText("Laboratorio de Artes Visuales")).toBeInTheDocument()
    expect(screen.getAllByText(/AV-2026-A/i).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText(/Taller 204/i).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText("Camila Andrea Morales Giraldo")).toBeInTheDocument()
    expect(
      screen.getByText(/publicación de evaluación cualitativa/i)
    ).toBeInTheDocument()
  })
})
