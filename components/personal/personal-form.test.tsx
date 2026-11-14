import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import * as personalActions from '@/features/personal/personal.actions'
import { toast } from 'sonner'
import { PersonalForm } from './personal-form'

vi.mock('@/features/personal/personal.actions', () => ({
  registerPersonalAction: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

function llenarFormularioPersonal() {
  fireEvent.change(screen.getByLabelText(/tipo de documento/i), { target: { value: 'CC' } })
  fireEvent.change(screen.getByLabelText(/número de documento/i), { target: { value: '1000000001' } })
  fireEvent.change(screen.getByLabelText(/^nombres/i), { target: { value: 'Carlos' } })
  fireEvent.change(screen.getByLabelText(/apellidos/i), { target: { value: 'Gómez' } })
  fireEvent.change(screen.getByLabelText(/fecha de nacimiento/i), { target: { value: '1990-05-15' } })
  fireEvent.change(screen.getByLabelText(/género/i), { target: { value: 'MASCULINO' } })
  fireEvent.change(screen.getByLabelText(/departamento/i), { target: { value: 'Risaralda' } })
  fireEvent.change(screen.getByLabelText(/ciudad de origen/i), { target: { value: 'Pereira' } })
  fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
    target: { value: 'colaborador@lucytejada.app' },
  })
}

describe('PersonalForm', () => {
  it('renderiza todos los campos requeridos para la vinculación y los roles permitidos', () => {
    render(<PersonalForm />)

    expect(screen.getByLabelText(/tipo de documento/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/número de documento/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^nombres/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/apellidos/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/fecha de nacimiento/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/género/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/país de origen/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /educador/i })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /administrativo/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /vincular colaborador|registrar personal/i })
    ).toBeInTheDocument()
  })

  it('muestra selector de departamento y ciudad únicamente cuando el país es Colombia, sin ciudad preseleccionada', () => {
    render(<PersonalForm />)

    expect(screen.getByLabelText(/departamento/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/ciudad de origen/i)).toHaveValue('')

    fireEvent.change(screen.getByLabelText(/país de origen/i), { target: { value: 'España' } })

    expect(screen.queryByLabelText(/departamento/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/ciudad.*origen/i)).not.toBeInTheDocument()
  })

  it('valida campos en el cliente antes de enviar y muestra mensajes de error sin invocar la server action', () => {
    render(<PersonalForm />)

    fireEvent.click(screen.getByRole('button', { name: /vincular colaborador/i }))

    expect(personalActions.registerPersonalAction).not.toHaveBeenCalled()
    expect(screen.getByText(/el tipo de documento es requerido|tipo de documento no válido/i)).toBeInTheDocument()
    expect(screen.getByText(/el número de documento debe tener al menos 5 caracteres|el número de documento es requerido/i)).toBeInTheDocument()
    expect(screen.getByText(/el nombre es requerido/i)).toBeInTheDocument()
    expect(screen.getByText(/los apellidos son requeridos/i)).toBeInTheDocument()
    expect(screen.getByText(/la fecha de nacimiento es requerida/i)).toBeInTheDocument()
    expect(screen.getByText(/el género es requerido|género no válido/i)).toBeInTheDocument()
    expect(screen.getByText(/el departamento es requerido/i)).toBeInTheDocument()
    expect(screen.getByText(/el municipio es requerido|ciudad o municipio no válido para colombia/i)).toBeInTheDocument()
    expect(screen.getByText(/el correo electrónico es requerido/i)).toBeInTheDocument()
  })

  it('valida en tiempo real y limpia o muestra errores en onChange/onBlur', () => {
    render(<PersonalForm />)

    const emailInput = screen.getByLabelText(/correo electrónico/i)
    fireEvent.change(emailInput, { target: { value: 'invalido' } })
    fireEvent.blur(emailInput)
    expect(screen.getByText(/ingrese un correo electrónico válido/i)).toBeInTheDocument()

    fireEvent.change(emailInput, { target: { value: 'valido@lucytejada.app' } })
    expect(screen.queryByText(/ingrese un correo electrónico válido/i)).not.toBeInTheDocument()

    const docInput = screen.getByLabelText(/número de documento/i)
    fireEvent.change(docInput, { target: { value: '123##456' } })
    fireEvent.blur(docInput)
    expect(screen.getByText(/el número de documento contiene caracteres no permitidos/i)).toBeInTheDocument()

    fireEvent.change(docInput, { target: { value: '1000000001' } })
    expect(screen.queryByText(/el número de documento contiene caracteres no permitidos/i)).not.toBeInTheDocument()

    const fechaInput = screen.getByLabelText(/fecha de nacimiento/i)
    fireEvent.change(fechaInput, { target: { value: '2020-01-01' } })
    fireEvent.blur(fechaInput)
    expect(screen.getByText(/el colaborador debe ser mayor de 18 años/i)).toBeInTheDocument()

    fireEvent.change(fechaInput, { target: { value: '1990-05-15' } })
    expect(screen.queryByText(/el colaborador debe ser mayor de 18 años/i)).not.toBeInTheDocument()

    const ciudadInput = screen.getByLabelText(/ciudad de origen/i)
    fireEvent.blur(ciudadInput)
    expect(screen.getByText(/el municipio es requerido/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/departamento/i), { target: { value: 'Risaralda' } })
    fireEvent.change(ciudadInput, { target: { value: 'Pereira' } })
    expect(screen.queryByText(/el municipio es requerido/i)).not.toBeInTheDocument()
  })

  it('muestra mensaje de confirmación de éxito y limpia el formulario tras una vinculación exitosa', async () => {
    vi.mocked(personalActions.registerPersonalAction).mockResolvedValueOnce({
      success: true,
      data: { success: true },
    })

    render(<PersonalForm />)
    llenarFormularioPersonal()

    fireEvent.click(screen.getByRole('button', { name: /vincular colaborador/i }))

    expect(personalActions.registerPersonalAction).toHaveBeenCalled()

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        'Colaborador vinculado con éxito',
        expect.objectContaining({
          description: expect.stringMatching(/invitación/i),
        })
      )
    })

    expect(screen.getByLabelText(/número de documento/i)).toHaveValue('')
    expect(screen.getByLabelText(/^nombres/i)).toHaveValue('')
    expect(screen.getByLabelText(/apellidos/i)).toHaveValue('')
    expect(screen.getByLabelText(/correo electrónico/i)).toHaveValue('')
  })

  it('muestra mensaje de alerta y conserva los datos ingresados cuando el servidor rechaza por duplicidad', async () => {
    vi.mocked(personalActions.registerPersonalAction).mockResolvedValueOnce({
      success: false,
      error: 'El número de documento ya se encuentra registrado.',
    })

    render(<PersonalForm />)
    llenarFormularioPersonal()

    fireEvent.click(screen.getByRole('button', { name: /vincular colaborador/i }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('El número de documento ya se encuentra registrado.')

    expect(screen.getByLabelText(/número de documento/i)).toHaveValue('1000000001')
    expect(screen.getByLabelText(/^nombres/i)).toHaveValue('Carlos')
    expect(screen.getByLabelText(/apellidos/i)).toHaveValue('Gómez')
    expect(screen.getByLabelText(/correo electrónico/i)).toHaveValue('colaborador@lucytejada.app')
  })
})
