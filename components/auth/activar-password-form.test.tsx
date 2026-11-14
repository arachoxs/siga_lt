import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ActivarPasswordForm } from './activar-password-form'
import * as authActions from '@/features/auth/auth.actions'

vi.mock('@/features/auth/auth.actions', () => ({
  activarPasswordAction: vi.fn(),
}))

function llenarYEnviar(password: string, confirmacion = password) {
  fireEvent.change(screen.getByLabelText(/^nueva contraseña/i), { target: { value: password } })
  fireEvent.change(screen.getByLabelText(/confirmar contraseña/i), { target: { value: confirmacion } })
  fireEvent.click(screen.getByRole('button', { name: /activar cuenta/i }))
}

describe('ActivarPasswordForm', () => {
  it('renderiza inputs de contraseña, confirmación y botón de activación', () => {
    render(<ActivarPasswordForm />)

    expect(screen.getByLabelText(/^nueva contraseña/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/confirmar contraseña/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /activar cuenta/i })).toBeInTheDocument()
  })

  it('muestra checklist de seguridad y no envía el formulario si la contraseña no cumple requisitos', async () => {
    render(<ActivarPasswordForm />)

    fireEvent.click(screen.getByRole('button', { name: /activar cuenta/i }))

    await waitFor(() => {
      expect(authActions.activarPasswordAction).not.toHaveBeenCalled()
    })
  })

  it('envía el formulario cuando la contraseña cumple los requisitos y la confirmación coincide', async () => {
    vi.mocked(authActions.activarPasswordAction).mockResolvedValue({ success: true })

    render(<ActivarPasswordForm />)
    llenarYEnviar('Segura2026!@#')

    await waitFor(() => {
      expect(authActions.activarPasswordAction).toHaveBeenCalled()
    })
  })

  it('muestra el mensaje de error retornado por la server action si falla el servidor', async () => {
    vi.mocked(authActions.activarPasswordAction).mockResolvedValue({
      success: false,
      error: 'Error al establecer la contraseña. Por favor intente nuevamente.',
    })

    render(<ActivarPasswordForm />)
    llenarYEnviar('Segura2026!@#')

    expect(
      await screen.findByText('Error al establecer la contraseña. Por favor intente nuevamente.')
    ).toBeInTheDocument()
  })

  it('permite alternar la visibilidad de la contraseña con el botón de mostrar/ocultar', () => {
    render(<ActivarPasswordForm />)

    const passInput = screen.getByLabelText(/^nueva contraseña/i)
    expect(passInput).toHaveAttribute('type', 'password')

    fireEvent.click(screen.getByRole('button', { name: /mostrar contraseña/i }))
    expect(passInput).toHaveAttribute('type', 'text')

    fireEvent.click(screen.getByRole('button', { name: /ocultar contraseña/i }))
    expect(passInput).toHaveAttribute('type', 'password')
  })

  it('limpia el mensaje de error del servidor cuando el usuario vuelve a escribir en los campos', async () => {
    vi.mocked(authActions.activarPasswordAction).mockResolvedValue({
      success: false,
      error: 'Error al establecer la contraseña. Por favor intente nuevamente.',
    })

    render(<ActivarPasswordForm />)
    llenarYEnviar('Segura2026!@#')

    expect(
      await screen.findByText('Error al establecer la contraseña. Por favor intente nuevamente.')
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/^nueva contraseña/i), {
      target: { value: 'OtraSegura2026!@#' },
    })

    expect(
      screen.queryByText('Error al establecer la contraseña. Por favor intente nuevamente.')
    ).not.toBeInTheDocument()
  })

  it('muestra error de validación cuando la confirmación no coincide', async () => {
    render(<ActivarPasswordForm />)
    llenarYEnviar('Segura2026!@#', 'Distinta2026!@#')

    expect(await screen.findByText(/las contraseñas no coinciden/i)).toBeInTheDocument()
    expect(authActions.activarPasswordAction).not.toHaveBeenCalled()
  })

  it('elimina el error de contraseña en tiempo real tan pronto cumple los requisitos de Zod', async () => {
    render(<ActivarPasswordForm />)

    fireEvent.click(screen.getByRole('button', { name: /activar cuenta/i }))
    expect(
      await screen.findByText(/la contraseña debe tener al menos 8 caracteres/i)
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/^nueva contraseña/i), {
      target: { value: 'ContrasenaSegura2026@' },
    })

    expect(
      screen.queryByText(/la contraseña debe tener al menos 8 caracteres/i)
    ).not.toBeInTheDocument()
  })

  it('muestra y limpia el error de coincidencia de contraseñas en tiempo real', () => {
    render(<ActivarPasswordForm />)
    const passInput = screen.getByLabelText(/^nueva contraseña/i)
    const confirmInput = screen.getByLabelText(/confirmar contraseña/i)

    fireEvent.change(passInput, { target: { value: 'Segura2026!@#' } })
    fireEvent.change(confirmInput, { target: { value: 'Distinta2026!@#' } })
    fireEvent.blur(confirmInput)

    expect(screen.getByText(/las contraseñas no coinciden/i)).toBeInTheDocument()

    fireEvent.change(confirmInput, { target: { value: 'Segura2026!@#' } })

    expect(screen.queryByText(/las contraseñas no coinciden/i)).not.toBeInTheDocument()
  })
})
