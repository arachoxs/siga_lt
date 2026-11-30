import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MatriculaWizard } from "./matricula-wizard"

function llenarDatosBasicos(fechaNacimiento = "2002-04-12") {
  fireEvent.change(screen.getByLabelText(/número de documento/i), {
    target: { value: "1088555210" },
  })
  fireEvent.change(screen.getByLabelText(/^nombres/i), {
    target: { value: "Camila" },
  })
  fireEvent.change(screen.getByLabelText(/^apellidos/i), {
    target: { value: "Mejía" },
  })
  fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
    target: { value: "camila@correo.co" },
  })
  fireEvent.change(screen.getByLabelText(/^teléfono/i), {
    target: { value: "3105559988" },
  })
  fireEvent.change(screen.getByLabelText(/fecha de nacimiento/i), {
    target: { value: fechaNacimiento },
  })
  fireEvent.change(screen.getByLabelText(/dirección/i), {
    target: { value: "Cra 12 #15-20" },
  })
  fireEvent.change(screen.getByLabelText(/barrio/i), {
    target: { value: "Centro" },
  })
}

describe("MatriculaWizard", () => {
  it("muestra los campos de acudiente cuando el aspirante es menor de edad", () => {
    render(<MatriculaWizard />)

    expect(screen.queryByLabelText(/nombre del acudiente/i)).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/fecha de nacimiento/i), {
      target: { value: "2012-05-14" },
    })

    expect(screen.getByLabelText(/nombre del acudiente/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/documento del acudiente/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/teléfono del acudiente/i)).toBeInTheDocument()
  })

  it("exige autorización de tratamiento de datos y enlace a /privacidad", async () => {
    render(<MatriculaWizard />)

    expect(
      screen.getByRole("link", { name: /política de tratamiento de datos/i })
    ).toHaveAttribute("href", "/privacidad")

    llenarDatosBasicos("2002-04-12")
    fireEvent.click(screen.getByRole("button", { name: /completar matrícula/i }))

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/tratamiento de datos/i)
    })
  })

  it("valida el rango de edad permitido para el programa seleccionado", async () => {
    render(<MatriculaWizard />)

    llenarDatosBasicos("1990-01-15")
    fireEvent.change(screen.getByLabelText(/programa formativo/i), {
      target: { value: "banda-musico-marcial" },
    })
    fireEvent.click(screen.getByRole("checkbox", { name: /autorizo el tratamiento/i }))
    fireEvent.click(screen.getByRole("button", { name: /completar matrícula/i }))

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/rango de edad/i)
    })
  })

  it("confirma la matrícula y permite cambiar la contraseña temporal inicial", async () => {
    render(<MatriculaWizard />)

    llenarDatosBasicos("2000-08-20")
    fireEvent.change(screen.getByLabelText(/programa formativo/i), {
      target: { value: "coros" },
    })
    fireEvent.click(screen.getByRole("checkbox", { name: /autorizo el tratamiento/i }))
    fireEvent.click(screen.getByRole("button", { name: /completar matrícula/i }))

    await waitFor(() => {
      expect(screen.getByText(/matrícula confirmada/i)).toBeInTheDocument()
      expect(screen.getByText(/CO-2026-A/i)).toBeInTheDocument()
      expect(screen.getByText(/contraseña temporal/i)).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole("button", { name: /activar contraseña/i }))
    fireEvent.change(screen.getByLabelText(/^nueva contraseña/i), {
      target: { value: "Cultura2026*" },
    })
    fireEvent.change(screen.getByLabelText(/confirmar contraseña/i), {
      target: { value: "Cultura2026*" },
    })
    fireEvent.click(screen.getByRole("button", { name: /guardar contraseña/i }))

    await waitFor(() => {
      expect(screen.getByText(/contraseña definitiva activada/i)).toBeInTheDocument()
    })
  })
})
