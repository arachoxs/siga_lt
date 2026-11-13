import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ActivarPasswordForm } from './activar-password-form'
import * as authActions from '@/features/auth/auth.actions'

vi.mock('@/features/auth/auth.actions', () => ({
  activarPasswordAction: vi.fn(),
}))

describe('ActivarPasswordForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza inputs de contraseña, confirmación y botón de activación', () => {
    render(<ActivarPasswordForm />)

    expect(screen.getByLabelText(/^nueva contraseña/i)).toBeDefined()
    expect(screen.getByLabelText(/confirmar contraseña/i)).toBeDefined()
    expect(screen.getByRole('button', { name: /activar cuenta/i })).toBeDefined()
  })

  it('muestra checklist de seguridad y no envía el formulario si la contraseña no cumple requisitos', async () => {
    render(<ActivarPasswordForm />)

    const submitBtn = screen.getByRole('button', { name: /activar cuenta/i })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(authActions.activarPasswordAction).not.toHaveBeenCalled()
    })
  })

  it('envía el formulario cuando la contraseña cumple los requisitos y la confirmación coincide', async () => {
    vi.mocked(authActions.activarPasswordAction).mockResolvedValue({
      success: true,
    })

    render(<ActivarPasswordForm />)

    const passInput = screen.getByLabelText(/^nueva contraseña/i)
    const confirmInput = screen.getByLabelText(/confirmar contraseña/i)
    const submitBtn = screen.getByRole('button', { name: /activar cuenta/i })

    fireEvent.change(passInput, { target: { value: 'Segura2026!@#' } })
    fireEvent.change(confirmInput, { target: { value: 'Segura2026!@#' } })
    fireEvent.click(submitBtn)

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

    const passInput = screen.getByLabelText(/^nueva contraseña/i)
    const confirmInput = screen.getByLabelText(/confirmar contraseña/i)
    const submitBtn = screen.getByRole('button', { name: /activar cuenta/i })

    fireEvent.change(passInput, { target: { value: 'Segura2026!@#' } })
    fireEvent.change(confirmInput, { target: { value: 'Segura2026!@#' } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(
        screen.getByText('Error al establecer la contraseña. Por favor intente nuevamente.')
      ).toBeDefined()
    })
  })

  it('permite alternar la visibilidad de la contraseña con el botón de mostrar/ocultar', () => {
    render(<ActivarPasswordForm />)

    const passInput = screen.getByLabelText(/^nueva contraseña/i) as HTMLInputElement
    expect(passInput.type).toBe('password')

    const toggleBtn = screen.getByRole('button', { name: /mostrar contraseña/i })
    fireEvent.click(toggleBtn)

    expect(passInput.type).toBe('text')

    const hideBtn = screen.getByRole('button', { name: /ocultar contraseña/i })
    fireEvent.click(hideBtn)

    expect(passInput.type).toBe('password')
  })

  it('limpia el mensaje de error del servidor cuando el usuario vuelve a escribir en los campos', async () => {
    vi.mocked(authActions.activarPasswordAction).mockResolvedValue({
      success: false,
      error: 'Error al establecer la contraseña. Por favor intente nuevamente.',
    })

    render(<ActivarPasswordForm />)

    const passInput = screen.getByLabelText(/^nueva contraseña/i)
    const confirmInput = screen.getByLabelText(/confirmar contraseña/i)
    const submitBtn = screen.getByRole('button', { name: /activar cuenta/i })

    fireEvent.change(passInput, { target: { value: 'Segura2026!@#' } })
    fireEvent.change(confirmInput, { target: { value: 'Segura2026!@#' } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(
        screen.getByText('Error al establecer la contraseña. Por favor intente nuevamente.')
      ).toBeDefined()
    })

    // El usuario edita la contraseña
    fireEvent.change(passInput, { target: { value: 'OtraSegura2026!@#' } })

    expect(
      screen.queryByText('Error al establecer la contraseña. Por favor intente nuevamente.')
    ).toBeNull()
  })

  it('muestra error de validación cuando la confirmación no coincide', async () => {
    render(<ActivarPasswordForm />)

    const passInput = screen.getByLabelText(/^nueva contraseña/i)
    const confirmInput = screen.getByLabelText(/confirmar contraseña/i)
    const submitBtn = screen.getByRole('button', { name: /activar cuenta/i })

    fireEvent.change(passInput, { target: { value: 'Segura2026!@#' } })
    fireEvent.change(confirmInput, { target: { value: 'Distinta2026!@#' } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByText(/las contraseñas no coinciden/i)).toBeDefined()
      expect(authActions.activarPasswordAction).not.toHaveBeenCalled()
    })
  })

  it('elimina el error de contraseña en tiempo real tan pronto cumple los requisitos de Zod', async () => {
    render(<ActivarPasswordForm />)
    const passInput = screen.getByLabelText(/^nueva contraseña/i)
    const submitBtn = screen.getByRole('button', { name: /activar cuenta/i })

    // 1. Submit para forzar el error
    fireEvent.click(submitBtn)
    await waitFor(() => {
      expect(screen.getByText(/la contraseña debe tener al menos 8 caracteres/i)).toBeDefined()
    })

    // 2. Escribir contraseña válida en tiempo real
    fireEvent.change(passInput, { target: { value: 'ContrasenaSegura2026@' } })

    // 3. El error de requisitos debe desaparecer en tiempo real
    expect(screen.queryByText(/la contraseña debe tener al menos 8 caracteres/i)).toBeNull()
  })

  it('muestra y limpia el error de coincidencia de contraseñas en tiempo real', async () => {
    render(<ActivarPasswordForm />)
    const passInput = screen.getByLabelText(/^nueva contraseña/i)
    const confirmInput = screen.getByLabelText(/confirmar contraseña/i)

    fireEvent.change(passInput, { target: { value: 'Segura2026!@#' } })

    // Desenfocar con contraseña distinta muestra error
    fireEvent.change(confirmInput, { target: { value: 'Distinta2026!@#' } })
    fireEvent.blur(confirmInput)

    expect(screen.getByText(/las contraseñas no coinciden/i)).toBeDefined()

    // Corregir en tiempo real para que coincida exactamente
    fireEvent.change(confirmInput, { target: { value: 'Segura2026!@#' } })

    // El error debe desaparecer en tiempo real
    expect(screen.queryByText(/las contraseñas no coinciden/i)).toBeNull()
  })
})
