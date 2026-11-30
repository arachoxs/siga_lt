import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MiPerfilForm } from "./mi-perfil-form"

describe("MiPerfilForm", () => {
  it("mantiene bloqueados los campos de identidad y permite actualizar datos de contacto", async () => {
    render(<MiPerfilForm />)

    expect(screen.getByLabelText(/tipo de documento/i)).toBeDisabled()
    expect(screen.getByLabelText(/número de documento/i)).toBeDisabled()

    const telefonoInput = screen.getByLabelText(/^teléfono/i)
    fireEvent.change(telefonoInput, { target: { value: "3150001122" } })
    fireEvent.click(screen.getByRole("button", { name: /guardar cambios/i }))

    await waitFor(() => {
      expect(screen.getByText(/datos actualizados/i)).toBeInTheDocument()
    })
  })
})
