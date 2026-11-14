import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LoginForm } from './login-form'
import * as authActions from '@/features/auth/auth.actions'

vi.mock('@/features/auth/auth.actions', () => ({
  loginAction: vi.fn(),
}))

describe('LoginForm', () => {
  it('renderiza campos de correo, contraseña y botón de ingreso', () => {
    render(<LoginForm />)

    expect(screen.getByLabelText(/correo/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument()
  })

  it('valida campos en el frontend y muestra errores si están vacíos sin llamar al servidor', async () => {
    render(<LoginForm />)

    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByText(/el correo electrónico es requerido/i)).toBeInTheDocument()
    expect(screen.getByText(/la contraseña es requerida/i)).toBeInTheDocument()
    expect(authActions.loginAction).not.toHaveBeenCalled()
  })

  it('muestra mensaje de error global cuando el servidor rechaza las credenciales', async () => {
    vi.mocked(authActions.loginAction).mockResolvedValue({
      success: false,
      error: 'Credenciales inválidas. Por favor verifique sus datos.',
    })

    render(<LoginForm />)

    fireEvent.change(screen.getByLabelText(/correo/i), { target: { value: 'admin@example.com' } })
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'wrongpassword' } })
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    await waitFor(() => {
      expect(
        screen.getByText('Credenciales inválidas. Por favor verifique sus datos.')
      ).toBeInTheDocument()
    })

    expect(authActions.loginAction).toHaveBeenCalled()
  })
})
