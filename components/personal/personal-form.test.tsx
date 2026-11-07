import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PersonalForm } from './personal-form'

vi.mock('@/features/personal/personal.actions', () => ({
  registerPersonalAction: vi.fn(),
}))

describe('PersonalForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza todos los campos requeridos para la vinculación y los roles permitidos', () => {
    render(<PersonalForm />)

    // 1. Tipo y número de documento
    expect(screen.getByLabelText(/tipo de documento/i)).toBeDefined()
    expect(screen.getByLabelText(/número de documento/i)).toBeDefined()

    // 2. Nombres y apellidos
    expect(screen.getByLabelText(/^nombres/i)).toBeDefined()
    expect(screen.getByLabelText(/apellidos/i)).toBeDefined()

    // 3. Fecha de nacimiento y género
    expect(screen.getByLabelText(/fecha de nacimiento/i)).toBeDefined()
    expect(screen.getByLabelText(/género/i)).toBeDefined()

    // 4. País y ciudad de origen
    expect(screen.getByLabelText(/país de origen/i)).toBeDefined()
    expect(screen.getByLabelText(/ciudad.*origen/i)).toBeDefined()

    // 5. Correo institucional y rol
    expect(screen.getByLabelText(/correo electrónico/i)).toBeDefined()
    const rolSelect = screen.getByLabelText(/rol/i)
    expect(rolSelect).toBeDefined()

    // 6. Botón de confirmación / vinculación
    expect(
      screen.getByRole('button', { name: /vincular colaborador|registrar personal/i })
    ).toBeDefined()
  })
})
