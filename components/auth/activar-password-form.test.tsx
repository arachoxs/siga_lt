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
})
