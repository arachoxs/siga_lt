import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DemoAccounts } from './demo-accounts'

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
  },
}))

describe('DemoAccounts', () => {
  it('muestra las 4 cuentas de prueba y rellena los campos de correo y contraseña al seleccionar una', () => {
    render(
      <div>
        <form>
          <label htmlFor="email">Correo</label>
          <input id="email" name="email" defaultValue="" />
          <label htmlFor="password">Contraseña</label>
          <input id="password" name="password" defaultValue="" />
        </form>
        <DemoAccounts />
      </div>
    )

    const toggle = screen.getByRole('button', { name: /accesos de prueba/i })
    fireEvent.click(toggle)

    expect(screen.getByText('superadmin@siga.edu.co')).toBeInTheDocument()
    expect(screen.getByText('admin@siga.edu.co')).toBeInTheDocument()
    expect(screen.getByText('educador@siga.edu.co')).toBeInTheDocument()
    expect(screen.getByText('estudiante@siga.edu.co')).toBeInTheDocument()

    const botonesUsar = screen.getAllByRole('button', { name: /usar/i })
    expect(botonesUsar).toHaveLength(4)

    fireEvent.click(botonesUsar[2])

    expect(screen.getByLabelText(/correo/i)).toHaveValue('educador@siga.edu.co')
    expect(screen.getByLabelText(/contraseña/i)).toHaveValue('Educador2026*!')
  })
})
