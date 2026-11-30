import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MisGruposView } from "./mis-grupos-view"

describe("MisGruposView", () => {
  it("muestra los grupos asignados al educador y permite consultar sus estudiantes", () => {
    render(<MisGruposView />)

    expect(screen.getByText("AV-2026-A")).toBeInTheDocument()
    expect(screen.getByText("AV-2026-B")).toBeInTheDocument()

    expect(screen.getByText("Sofía Castañeda Ríos")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /AV-2026-B/i }))

    expect(screen.getByText("Andrés Felipe Ocampo Grisales")).toBeInTheDocument()
  })
})
