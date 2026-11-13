import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PersonalTable } from './personal-table'
import { PaginatedPersonalResult } from '@/features/personal/personal.schemas'

vi.mock('@/features/personal/personal.actions', () => ({
  listPersonalAction: vi.fn(),
  desactivarPersonalAction: vi.fn(),
}))

const mockData: PaginatedPersonalResult = {
  items: [
    {
      id_usuario: 'user-1',
      nombre_de_usuario: 'cgomez',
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
      nombre_de_usuario: 'mrodriguez',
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
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza la lista de colaboradores con los datos y badges correspondientes', () => {
    render(<PersonalTable initialData={mockData} />)

    expect(screen.getByText('Colaboradores Registrados')).toBeDefined()
    expect(screen.getByText('Total: 2 colaboradores')).toBeDefined()

    // Headers
    expect(screen.getByRole('columnheader', { name: /colaborador/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /documento/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /correo electrónico/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /rol/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /estado/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /acciones/i })).toBeDefined()

    // Contenido
    expect(screen.getByText('Carlos Gómez')).toBeDefined()
    expect(screen.getByText('carlos@siga.edu.co')).toBeDefined()
    expect(screen.getByText('Administrativo')).toBeDefined()
    expect(screen.getByText('Activo')).toBeDefined()

    expect(screen.getByText('María Rodríguez')).toBeDefined()
    expect(screen.getByText('maria@siga.edu.co')).toBeDefined()
    expect(screen.getByText('Educador')).toBeDefined()
    expect(screen.getByText('Inactivo')).toBeDefined()
  })

  it('la columna Estado tiene alineación text-left consistente con los datos', () => {
    render(<PersonalTable initialData={mockData} />)

    const estadoHeader = screen.getByRole('columnheader', { name: /estado/i })
    expect(estadoHeader.className).toContain('text-left')
  })

  it('el botón de desactivar está habilitado para usuarios activos y deshabilitado para inactivos', () => {
    render(<PersonalTable initialData={mockData} />)

    const botonesDesactivar = screen.getAllByRole('button', { name: /desactivar/i })
    expect(botonesDesactivar).toHaveLength(2)

    // Primer colaborador activo: botón habilitado
    expect(botonesDesactivar[0].hasAttribute('disabled')).toBe(false)

    // Segundo colaborador inactivo: botón deshabilitado
    expect(botonesDesactivar[1].hasAttribute('disabled')).toBe(true)
  })

  it('abre el diálogo de confirmación de desactivación al pulsar el botón', () => {
    render(<PersonalTable initialData={mockData} />)

    const botonesDesactivar = screen.getAllByRole('button', { name: /desactivar/i })
    fireEvent.click(botonesDesactivar[0])

    expect(screen.getByText(/confirmar desactivación/i)).toBeDefined()
    expect(screen.getAllByText(/carlos gómez/i)).toHaveLength(2)
  })

  it('muestra estado vacío amigable cuando no hay colaboradores', () => {
    const emptyData: PaginatedPersonalResult = {
      items: [],
      total: 0,
      pagina: 1,
      limite: 10,
      totalPaginas: 0,
    }

    render(<PersonalTable initialData={emptyData} />)

    expect(screen.getByText(/no hay personal registrado/i)).toBeDefined()
  })
})
