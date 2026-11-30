import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { AuditoriaWorkspace } from "./auditoria-workspace"

vi.mock("@/features/auditoria/auditoria.actions", () => ({
  listAuditoriaAction: vi.fn(),
}))

describe("AuditoriaWorkspace", () => {
  it("alterna entre cambios en registros y el registro de inicios de sesión", () => {
    render(
      <AuditoriaWorkspace
        initialData={{
          items: [],
          total: 0,
          pagina: 1,
          limite: 10,
          totalPaginas: 0,
        }}
      />
    )

    expect(
      screen.getByRole("tab", { name: /cambios en registros/i })
    ).toHaveAttribute("aria-selected", "true")

    fireEvent.click(screen.getByRole("tab", { name: /inicios de sesión/i }))

    expect(
      screen.getByRole("tab", { name: /inicios de sesión/i })
    ).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("superadmin@siga.edu.co")).toBeInTheDocument()
    expect(screen.getAllByText("admin@siga.edu.co").length).toBeGreaterThanOrEqual(1)

    fireEvent.change(screen.getByLabelText(/filtrar por resultado/i), {
      target: { value: "Fallido" },
    })

    expect(screen.queryByText("superadmin@siga.edu.co")).not.toBeInTheDocument()
    expect(screen.getByText("admin@siga.edu.co")).toBeInTheDocument()
  })
})
