import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PaginatedPersonalResult } from '@/features/personal/personal.schemas'
import { PersonalTable } from './personal-table'

vi.mock('@/features/personal/personal.actions', () => ({
  listPersonalAction: vi.fn(),
  desactivarPersonalAction: vi.fn(),
}))

const mockData: PaginatedPersonalResult = {
  items: [
    {
      id_usuario: 'user-1',
      tipo_documento: 'CC',
      numero_documento: '1234567890',
      nombre: 'Carlos',
      apellidos: 'Gómez',
      email: 'carlos@siga.edu.co',
      rol: 'ADMINISTRATIVO',
      activo: true,
    },
    {
      id_usuario: 'user-2',
      tipo_documento: 'CE',
      numero_documento: '987654321',
      nombre: 'María',
      apellidos: 'Rodríguez',
      email: 'maria@siga.edu.co',
      rol: 'EDUCADOR',
      activo: false,
    },
  ],
  total: 2,
  pagina: 1,
  limite: 10,
  totalPaginas: 1,
}

describe('PersonalTable', () => {
  it('renderiza la lista de colaboradores con los datos y badges correspondientes', () => {
    render(<PersonalTable initialData={mockData} />)

    expect(screen.getByText('Colaboradores Registrados')).toBeInTheDocument()
    expect(screen.getByText('Total: 2 colaboradores')).toBeInTheDocument()

    expect(screen.getByRole('columnheader', { name: /colaborador/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /documento/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /correo electrónico/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /rol/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /estado/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /acciones/i })).toBeInTheDocument()

    expect(screen.getByText('Carlos Gómez')).toBeInTheDocument()
    expect(screen.getByText('carlos@siga.edu.co')).toBeInTheDocument()
    expect(screen.getByText('Administrativo')).toBeInTheDocument()
    expect(screen.getByText('Activo')).toBeInTheDocument()

    expect(screen.getByText('María Rodríguez')).toBeInTheDocument()
    expect(screen.getByText('maria@siga.edu.co')).toBeInTheDocument()
    expect(screen.getByText('Educador')).toBeInTheDocument()
    expect(screen.getByText('Inactivo')).toBeInTheDocument()
  })

  it('la columna Estado tiene alineación text-left consistente con los datos', () => {
    render(<PersonalTable initialData={mockData} />)

    expect(screen.getByRole('columnheader', { name: /estado/i })).toHaveClass('text-left')
  })

  it('el botón de desactivar está habilitado para usuarios activos y deshabilitado para inactivos', () => {
    render(<PersonalTable initialData={mockData} />)

    const botonesDesactivar = screen.getAllByRole('button', { name: /desactivar/i })
    expect(botonesDesactivar).toHaveLength(2)
    expect(botonesDesactivar[0]).toBeEnabled()
    expect(botonesDesactivar[1]).toBeDisabled()
  })

  it('abre el diálogo de confirmación de desactivación al pulsar el botón', () => {
    render(<PersonalTable initialData={mockData} />)

    fireEvent.click(screen.getAllByRole('button', { name: /desactivar/i })[0])

    expect(screen.getByText(/confirmar desactivación/i)).toBeInTheDocument()
    expect(screen.getAllByText(/carlos gómez/i)).toHaveLength(2)
  })

  it('muestra estado vacío amigable cuando no hay colaboradores', () => {
    render(
      <PersonalTable
        initialData={{ items: [], total: 0, pagina: 1, limite: 10, totalPaginas: 0 }}
      />
    )

    expect(screen.getByText(/no hay personal registrado/i)).toBeInTheDocument()
  })

  it('permite reactivar a un colaborador inactivo tras confirmar en el diálogo', () => {
    render(<PersonalTable initialData={mockData} />)

    fireEvent.click(screen.getByRole('button', { name: /reactivar/i }))
    expect(screen.getByText(/confirmar reactivación/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /reactivar colaborador/i }))
    expect(screen.queryByText('Inactivo')).not.toBeInTheDocument()
    expect(screen.getAllByText('Activo')).toHaveLength(2)
  })
})
