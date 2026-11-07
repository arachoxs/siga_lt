import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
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

    // 4. País de origen
    expect(screen.getByLabelText(/país de origen/i)).toBeDefined()

    // 5. Correo institucional y roles en radio cards destacadas
    expect(screen.getByLabelText(/correo electrónico/i)).toBeDefined()
    expect(screen.getByRole('radio', { name: /educador/i })).toBeDefined()
    expect(screen.getByRole('radio', { name: /administrativo/i })).toBeDefined()

    // 6. Botón de confirmación / vinculación
    expect(
      screen.getByRole('button', { name: /vincular colaborador|registrar personal/i })
    ).toBeDefined()
  })

  it('muestra selector de departamento y ciudad únicamente cuando el país es Colombia, sin ciudad preseleccionada', () => {
    render(<PersonalForm />)

    // Por defecto país es Colombia: debe mostrar departamento y ciudad de origen sin valor inicial
    const selectDepto = screen.getByLabelText(/departamento/i) as HTMLSelectElement
    const selectCiudad = screen.getByLabelText(/ciudad de origen/i) as HTMLSelectElement
    expect(selectDepto).toBeDefined()
    expect(selectCiudad).toBeDefined()
    expect(selectCiudad.value).toBe('')

    // Al seleccionar otro país (ej. España), no debe mostrar departamento ni ciudad de origen
    const selectPais = screen.getByLabelText(/país de origen/i)
    fireEvent.change(selectPais, { target: { value: 'España' } })

    expect(screen.queryByLabelText(/departamento/i)).toBeNull()
    expect(screen.queryByLabelText(/ciudad.*origen/i)).toBeNull()
  })
})
