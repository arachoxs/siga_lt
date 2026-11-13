import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { PersonalForm } from './personal-form'
import { toast } from 'sonner'

vi.mock('@/features/personal/personal.actions', () => ({
  registerPersonalAction: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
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

  it('valida campos en el cliente antes de enviar y muestra mensajes de error sin invocar la server action', async () => {
    const { registerPersonalAction } = await import('@/features/personal/personal.actions')

    render(<PersonalForm />)

    // Enviamos el formulario vacío
    const submitButton = screen.getByRole('button', { name: /vincular colaborador/i })
    fireEvent.click(submitButton)

    // No debe llamar a la server action
    expect(registerPersonalAction).not.toHaveBeenCalled()

    // Debe mostrar los mensajes de validación requeridos
    expect(screen.getByText(/el tipo de documento es requerido|tipo de documento no válido/i)).toBeDefined()
    expect(screen.getByText(/el número de documento debe tener al menos 5 caracteres|el número de documento es requerido/i)).toBeDefined()
    expect(screen.getByText(/el nombre es requerido/i)).toBeDefined()
    expect(screen.getByText(/los apellidos son requeridos/i)).toBeDefined()
    expect(screen.getByText(/la fecha de nacimiento es requerida/i)).toBeDefined()
    expect(screen.getByText(/el género es requerido|género no válido/i)).toBeDefined()
    expect(screen.getByText(/el departamento es requerido/i)).toBeDefined()
    expect(screen.getByText(/el municipio es requerido|ciudad o municipio no válido para colombia/i)).toBeDefined()
    expect(screen.getByText(/el correo electrónico es requerido/i)).toBeDefined()
  })

  it('valida en tiempo real y limpia o muestra errores en onChange/onBlur', () => {
    render(<PersonalForm />)

    const emailInput = screen.getByLabelText(/correo electrónico/i)

    // 1. Escribir email inválido y desenfocar (onBlur): debe mostrar error
    fireEvent.change(emailInput, { target: { value: 'invalido' } })
    fireEvent.blur(emailInput)
    expect(screen.getByText(/ingrese un correo electrónico válido/i)).toBeDefined()

    // 2. Corregir email (onChange): debe limpiar el error en tiempo real
    fireEvent.change(emailInput, { target: { value: 'valido@lucytejada.app' } })
    expect(screen.queryByText(/ingrese un correo electrónico válido/i)).toBeNull()

    // 3. Documento con caracteres inválidos en onBlur
    const docInput = screen.getByLabelText(/número de documento/i)
    fireEvent.change(docInput, { target: { value: '123##456' } })
    fireEvent.blur(docInput)
    expect(screen.getByText(/el número de documento contiene caracteres no permitidos/i)).toBeDefined()

    // 4. Corregir documento (onChange): debe limpiar el error
    fireEvent.change(docInput, { target: { value: '1000000001' } })
    expect(screen.queryByText(/el número de documento contiene caracteres no permitidos/i)).toBeNull()

    // 5. Fecha de nacimiento menor de edad en onBlur
    const fechaInput = screen.getByLabelText(/fecha de nacimiento/i)
    fireEvent.change(fechaInput, { target: { value: '2020-01-01' } })
    fireEvent.blur(fechaInput)
    expect(screen.getByText(/el colaborador debe ser mayor de 18 años/i)).toBeDefined()

    // 6. Corregir fecha de nacimiento (onChange): mayor de edad
    fireEvent.change(fechaInput, { target: { value: '1990-05-15' } })
    expect(screen.queryByText(/el colaborador debe ser mayor de 18 años/i)).toBeNull()

    // 7. Ciudad de origen vacía en onBlur (estando en Colombia)
    const ciudadInput = screen.getByLabelText(/ciudad de origen/i)
    fireEvent.blur(ciudadInput)
    expect(screen.getByText(/el municipio es requerido/i)).toBeDefined()

    // 8. Seleccionar departamento y luego ciudad (onChange): debe limpiar el error en tiempo real
    const deptoInput = screen.getByLabelText(/departamento/i)
    fireEvent.change(deptoInput, { target: { value: 'Risaralda' } })
    fireEvent.change(ciudadInput, { target: { value: 'Pereira' } })
    expect(screen.queryByText(/el municipio es requerido/i)).toBeNull()
  })

  it('muestra mensaje de confirmación de éxito y limpia el formulario tras una vinculación exitosa', async () => {
    const { registerPersonalAction } = await import('@/features/personal/personal.actions')
    vi.mocked(registerPersonalAction).mockResolvedValueOnce({
      success: true,
      data: { success: true },
    })

    render(<PersonalForm />)

    // Diligenciar todos los campos con datos válidos
    fireEvent.change(screen.getByLabelText(/tipo de documento/i), { target: { value: 'CC' } })
    fireEvent.change(screen.getByLabelText(/número de documento/i), { target: { value: '1000000001' } })
    fireEvent.change(screen.getByLabelText(/^nombres/i), { target: { value: 'Carlos' } })
    fireEvent.change(screen.getByLabelText(/apellidos/i), { target: { value: 'Gómez' } })
    fireEvent.change(screen.getByLabelText(/fecha de nacimiento/i), { target: { value: '1990-05-15' } })
    fireEvent.change(screen.getByLabelText(/género/i), { target: { value: 'MASCULINO' } })
    fireEvent.change(screen.getByLabelText(/departamento/i), { target: { value: 'Risaralda' } })
    fireEvent.change(screen.getByLabelText(/ciudad de origen/i), { target: { value: 'Pereira' } })
    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'colaborador@lucytejada.app' } })

    // Enviar el formulario
    fireEvent.click(screen.getByRole('button', { name: /vincular colaborador/i }))

    // Comprobar llamada a la server action
    expect(registerPersonalAction).toHaveBeenCalled()

    // Debe mostrar toast de éxito/confirmación
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        'Colaborador vinculado con éxito',
        expect.objectContaining({
          description: expect.stringMatching(/invitación/i),
        })
      )
    })

    // Los campos de texto deben haberse reseteado/limpiado
    expect((screen.getByLabelText(/número de documento/i) as HTMLInputElement).value).toBe('')
    expect((screen.getByLabelText(/^nombres/i) as HTMLInputElement).value).toBe('')
    expect((screen.getByLabelText(/apellidos/i) as HTMLInputElement).value).toBe('')
    expect((screen.getByLabelText(/correo electrónico/i) as HTMLInputElement).value).toBe('')
  })

  it('muestra mensaje de alerta y conserva los datos ingresados cuando el servidor rechaza por duplicidad', async () => {
    const { registerPersonalAction } = await import('@/features/personal/personal.actions')
    vi.mocked(registerPersonalAction).mockResolvedValueOnce({
      success: false,
      error: 'El número de documento ya se encuentra registrado.',
    })

    render(<PersonalForm />)

    // Diligenciar los campos
    fireEvent.change(screen.getByLabelText(/tipo de documento/i), { target: { value: 'CC' } })
    fireEvent.change(screen.getByLabelText(/número de documento/i), { target: { value: '1000000001' } })
    fireEvent.change(screen.getByLabelText(/^nombres/i), { target: { value: 'Carlos' } })
    fireEvent.change(screen.getByLabelText(/apellidos/i), { target: { value: 'Gómez' } })
    fireEvent.change(screen.getByLabelText(/fecha de nacimiento/i), { target: { value: '1990-05-15' } })
    fireEvent.change(screen.getByLabelText(/género/i), { target: { value: 'MASCULINO' } })
    fireEvent.change(screen.getByLabelText(/departamento/i), { target: { value: 'Risaralda' } })
    fireEvent.change(screen.getByLabelText(/ciudad de origen/i), { target: { value: 'Pereira' } })
    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'colaborador@lucytejada.app' } })

    // Enviar el formulario
    fireEvent.click(screen.getByRole('button', { name: /vincular colaborador/i }))

    // Debe mostrar la alerta con el mensaje de error del servidor
    const alert = await screen.findByRole('alert')
    expect(alert).toBeDefined()
    expect(alert.textContent).toContain('El número de documento ya se encuentra registrado.')

    // Los campos deben conservar la información ingresada por el usuario
    expect((screen.getByLabelText(/número de documento/i) as HTMLInputElement).value).toBe('1000000001')
    expect((screen.getByLabelText(/^nombres/i) as HTMLInputElement).value).toBe('Carlos')
    expect((screen.getByLabelText(/apellidos/i) as HTMLInputElement).value).toBe('Gómez')
    expect((screen.getByLabelText(/correo electrónico/i) as HTMLInputElement).value).toBe('colaborador@lucytejada.app')
  })
})
