import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import * as programasActions from '@/features/programas/programas.actions'
import { toast } from 'sonner'
import { ProgramasForm } from './programas-form'

vi.mock('@/features/programas/programas.actions', () => ({
  createProgramaAction: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

function llenarFormularioValido() {
  fireEvent.change(screen.getByLabelText(/nombre del programa/i), {
    target: { value: 'Danza Folclórica' },
  })
  fireEvent.change(screen.getByLabelText(/descripción del programa/i), {
    target: { value: 'Iniciación al baile y ritmo tradicional' },
  })
  fireEvent.change(screen.getByLabelText(/edad mínima/i), {
    target: { value: '6' },
  })
  fireEvent.change(screen.getByLabelText(/edad máxima/i), {
    target: { value: '12' },
  })
  fireEvent.change(screen.getByLabelText(/requisitos adicionales/i), {
    target: { value: 'Ropa cómoda y zapatillas' },
  })
}

describe('ProgramasForm (Frontend)', () => {
  it('renderiza todos los campos del formulario y el botón de registro', () => {
    render(<ProgramasForm />)

    expect(screen.getByLabelText(/nombre del programa/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/descripción del programa/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/edad mínima/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/edad máxima/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/requisitos adicionales/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /registrar programa/i })
    ).toBeInTheDocument()
  })

  it('valida en tiempo real y muestra u oculta errores según la corrección del usuario (Criterio 2)', async () => {
    render(<ProgramasForm />)

    const nombreInput = screen.getByLabelText(/nombre del programa/i)
    const submitButton = screen.getByRole('button', { name: /registrar programa/i })

    // 1. Error de nombre corto (< 3)
    fireEvent.change(nombreInput, { target: { value: 'Ab' } })
    fireEvent.blur(nombreInput)

    expect(screen.getByText(/al menos 3 caracteres/i)).toBeInTheDocument()
    expect(nombreInput).toBeInvalid()
    expect(submitButton).toBeDisabled()

    // 2. Corrección inmediata al escribir
    fireEvent.change(nombreInput, { target: { value: 'Teatro Musical' } })
    expect(screen.queryByText(/al menos 3 caracteres/i)).not.toBeInTheDocument()
    expect(nombreInput).toBeValid()

    // 3. Error de rango de edad: edad_maxima < edad_minima
    const edadMinInput = screen.getByLabelText(/edad mínima/i)
    const edadMaxInput = screen.getByLabelText(/edad máxima/i)

    fireEvent.change(edadMinInput, { target: { value: '18' } })
    fireEvent.change(edadMaxInput, { target: { value: '10' } })
    fireEvent.blur(edadMaxInput)

    expect(
      screen.getByText(/edad máxima no puede ser menor a la edad mínima/i)
    ).toBeInTheDocument()
    expect(edadMaxInput).toBeInvalid()
    expect(submitButton).toBeDisabled()

    // 4. Corrección de edad máxima remueve la alerta inmediatamente
    fireEvent.change(edadMaxInput, { target: { value: '25' } })
    expect(
      screen.queryByText(/edad máxima no puede ser menor a la edad mínima/i)
    ).not.toBeInTheDocument()
    expect(edadMaxInput).toBeValid()
  })

  it('persiste y muestra la confirmación de éxito con los datos registrados (Criterio 1)', async () => {
    const programaMock = {
      id_programa: 1,
      nombre: 'Danza Folclórica',
      descripcion: 'Iniciación al baile y ritmo tradicional',
      edad_minima: 6,
      edad_maxima: 12,
      requisitos_adicionales: 'Ropa cómoda y zapatillas',
    }

    vi.mocked(programasActions.createProgramaAction).mockResolvedValueOnce({
      success: true,
      data: programaMock,
    })

    const handleSuccess = vi.fn()
    render(<ProgramasForm onSuccess={handleSuccess} />)

    llenarFormularioValido()

    fireEvent.click(screen.getByRole('button', { name: /registrar programa/i }))

    expect(programasActions.createProgramaAction).toHaveBeenCalledTimes(1)

    // Verifica que aparezca la confirmación con los datos registrados
    await waitFor(() => {
      expect(screen.getByText(/¡programa registrado con éxito!/i)).toBeInTheDocument()
      expect(screen.getByText('Danza Folclórica')).toBeInTheDocument()
      expect(screen.getByText('Iniciación al baile y ritmo tradicional')).toBeInTheDocument()
      expect(screen.getByText('De 6 a 12 años')).toBeInTheDocument()
      expect(screen.getByText('Ropa cómoda y zapatillas')).toBeInTheDocument()
    })

    expect(toast.success).toHaveBeenCalledWith(
      expect.stringMatching(/registrado exitosamente/i),
      expect.any(Object)
    )
    expect(handleSuccess).toHaveBeenCalledWith(programaMock)

    // Reinicia con el botón "Registrar otro programa"
    fireEvent.click(screen.getByRole('button', { name: /registrar otro programa/i }))

    expect(
      screen.getByRole('button', { name: /registrar programa/i })
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/nombre del programa/i)).toHaveValue('')
  })

  it('muestra mensaje de alerta y conserva los datos ingresados ante error de duplicidad (Criterio 3)', async () => {
    vi.mocked(programasActions.createProgramaAction).mockResolvedValueOnce({
      success: false,
      error: 'Ya existe un programa académico con este nombre.',
    })

    render(<ProgramasForm />)

    llenarFormularioValido()

    fireEvent.click(screen.getByRole('button', { name: /registrar programa/i }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/ya existe un programa/i)

    // Conserva los datos ingresados
    expect(screen.getByLabelText(/nombre del programa/i)).toHaveValue('Danza Folclórica')
    expect(screen.getByLabelText(/descripción del programa/i)).toHaveValue(
      'Iniciación al baile y ritmo tradicional'
    )
  })
})
