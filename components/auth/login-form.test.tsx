import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LoginForm } from './login-form'
import * as authActions from '@/features/auth/auth.actions'

vi.mock('@/features/auth/auth.actions', () => ({
  loginAction: vi.fn(),
}))

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza campos de correo, contraseña y botón de ingreso', () => {
    render(<LoginForm />)

    expect(screen.getByLabelText(/correo/i)).toBeDefined()
    expect(screen.getByLabelText(/contraseña/i)).toBeDefined()
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeDefined()
  })

  it('valida campos en el frontend y muestra errores si están vacíos sin llamar al servidor', async () => {
    render(<LoginForm />)

    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/ingrese un correo electrónico válido/i)).toBeDefined()
      expect(screen.getByText(/la contraseña es requerida/i)).toBeDefined()
    })

    expect(authActions.loginAction).not.toHaveBeenCalled()
  })

  it('muestra mensaje de error global cuando el servidor rechaza las credenciales', async () => {
    vi.mocked(authActions.loginAction).mockResolvedValue({
      success: false,
      error: 'Credenciales inválidas. Por favor verifique sus datos.',
    })

    render(<LoginForm />)

    const emailInput = screen.getByLabelText(/correo/i)
    const passwordInput = screen.getByLabelText(/contraseña/i)
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i })

    fireEvent.change(emailInput, { target: { value: 'admin@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(
        screen.getByText('Credenciales inválidas. Por favor verifique sus datos.')
      ).toBeDefined()
    })

    expect(authActions.loginAction).toHaveBeenCalled()
  })
})
