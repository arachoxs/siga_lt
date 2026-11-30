import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MfaSettings } from "./mfa-settings"

describe("MfaSettings", () => {
  it("configura verificación en dos pasos, valida el código TOTP y muestra códigos de respaldo", async () => {
    render(<MfaSettings />)

    expect(screen.getByText("Desactivado")).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: /configurar aplicación autenticadora/i })
    )

    expect(screen.getByText("SIGALT2026SECURE")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/código de verificación/i), {
      target: { value: "123" },
    })
    fireEvent.click(screen.getByRole("button", { name: /activar mfa/i }))

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/6 dígitos/i)
    })

    fireEvent.change(screen.getByLabelText(/código de verificación/i), {
      target: { value: "482910" },
    })
    fireEvent.click(screen.getByRole("button", { name: /activar mfa/i }))

    await waitFor(() => {
      expect(screen.getByText("Activo")).toBeInTheDocument()
      expect(screen.getByText("LT-8429-A1")).toBeInTheDocument()
    })
  })
})
