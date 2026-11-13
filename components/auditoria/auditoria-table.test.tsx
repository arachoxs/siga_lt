import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AuditoriaTable } from './auditoria-table'
import { PaginatedAuditoriaResult } from '@/features/auditoria/auditoria.schemas'

vi.mock('@/features/auditoria/auditoria.actions', () => ({
  listAuditoriaAction: vi.fn(),
}))

const mockData: PaginatedAuditoriaResult = {
  items: [
    {
      id_auditoria: 1,
      tabla_afectada: 'usuarios',
      operacion: 'UPDATE',
      id_registro: 'user-123',
      datos_previos: { nombre: 'Juan Antiguo' },
      datos_nuevos: { nombre: 'Juan Nuevo' },
      id_autor: '11111111-1111-4111-a111-111111111111',
      fecha_creacion: '2026-02-15T14:30:00Z',
    },
    {
      id_auditoria: 2,
      tabla_afectada: 'personal',
      operacion: 'INSERT',
      id_registro: 'user-456',
      datos_previos: null,
      datos_nuevos: { rol: 'EDUCADOR' },
      id_autor: null,
      fecha_creacion: '2026-02-16T10:00:00Z',
    },
  ],
  total: 2,
  pagina: 1,
  limite: 10,
  totalPaginas: 1,
}

describe('AuditoriaTable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza la lista de eventos de auditoría con sus columnas y badges', () => {
    render(<AuditoriaTable initialData={mockData} />)

    expect(screen.getByText('Historial de Trazabilidad y Cambios')).toBeDefined()
    expect(screen.getByText('Total: 2 eventos registrados')).toBeDefined()

    // Headers
    expect(screen.getByRole('columnheader', { name: /fecha y hora/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /operación/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /tabla \/ entidad/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /id registro/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /autor/i })).toBeDefined()
    expect(screen.getByRole('columnheader', { name: /acciones/i })).toBeDefined()

    // Filas
    expect(screen.getByText('Modificación')).toBeDefined()
    expect(screen.getByText('Creación')).toBeDefined()
    expect(screen.getByText('usuarios')).toBeDefined()
    expect(screen.getByText('personal')).toBeDefined()
    expect(screen.getByText('user-123')).toBeDefined()
    expect(screen.getByText('Sistema / Sin sesión')).toBeDefined()
  })

  it('abre el modal de detalle con formato limpio, sin AI slop y sin (antes)/(después)', () => {
    render(<AuditoriaTable initialData={mockData} />)

    const botonesDetalle = screen.getAllByRole('button', { name: /ver detalle/i })
    expect(botonesDetalle).toHaveLength(2)

    fireEvent.click(botonesDetalle[0])

    // Título limpio
    expect(screen.getByText('Modificación de registro')).toBeDefined()

    // No debe contener "(Antes vs. Después)" ni "(Antes)" ni "(Después)"
    expect(screen.queryByText(/antes vs\. después/i)).toBeNull()
    expect(screen.queryByText(/\(antes\)/i)).toBeNull()
    expect(screen.queryByText(/\(después\)/i)).toBeNull()

    // Debe contener las etiquetas limpias
    expect(screen.getByText('Estado previo')).toBeDefined()
    expect(screen.getByText('Estado resultante')).toBeDefined()

    // No debe contener la frase AI slop "Inspección de la entidad..."
    expect(screen.queryByText(/inspección de la entidad/i)).toBeNull()

    // Metadata visible en tags
    expect(screen.getAllByText('usuarios')).toHaveLength(2) // 1 en tabla, 1 en modal
    expect(screen.getAllByText(/user-123/i)).toHaveLength(2)

    // Botón cerrar responsivo funciona
    const botonCerrar = screen.getByRole('button', { name: /cerrar/i })
    fireEvent.click(botonCerrar)

    expect(screen.queryByText('Modificación de registro')).toBeNull()
  })

  it('muestra estado vacío cuando no existen registros de auditoría', () => {
    const emptyData: PaginatedAuditoriaResult = {
      items: [],
      total: 0,
      pagina: 1,
      limite: 10,
      totalPaginas: 0,
    }

    render(<AuditoriaTable initialData={emptyData} />)

    expect(screen.getByText(/no hay eventos de auditoría/i)).toBeDefined()
  })
})
