import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PaginatedAuditoriaResult } from '@/features/auditoria/auditoria.schemas'
import { AuditoriaTable } from './auditoria-table'

vi.mock('@/features/auditoria/auditoria.actions', () => ({
  listAuditoriaAction: vi.fn(),
}))

const mockData: PaginatedAuditoriaResult = {
  items: [
    {
      id_auditoria: 1,
      tabla_afectada: 'usuario',
      operacion: 'UPDATE',
      id_registro: 'user-123',
      datos_previos: { nombre: 'Juan Antiguo' },
      datos_nuevos: { nombre: 'Juan Nuevo' },
      id_autor: '11111111-1111-4111-a111-111111111111',
      fecha_creacion: '2026-02-15T14:30:00Z',
    },
    {
      id_auditoria: 2,
      tabla_afectada: 'matricula',
      operacion: 'INSERT',
      id_registro: 'mat-456',
      datos_previos: null,
      datos_nuevos: { id_grupo: 10 },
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
  it('renderiza la lista de eventos de auditoría con sus columnas y badges', () => {
    render(<AuditoriaTable initialData={mockData} />)

    expect(screen.getByText('Historial de Trazabilidad y Cambios')).toBeInTheDocument()
    expect(screen.getByText('Total: 2 eventos registrados')).toBeInTheDocument()

    expect(screen.getByRole('columnheader', { name: /fecha y hora/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /operación/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /tabla \/ entidad/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /id registro/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /autor/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /acciones/i })).toBeInTheDocument()

    expect(screen.getByText('Modificación')).toBeInTheDocument()
    expect(screen.getByText('Creación')).toBeInTheDocument()
    expect(screen.getByText('usuario')).toBeInTheDocument()
    expect(screen.getByText('matricula')).toBeInTheDocument()
    expect(screen.getByText('user-123')).toBeInTheDocument()
    expect(screen.getByText('Sistema / Sin sesión')).toBeInTheDocument()
  })

  it('abre el modal de detalle con formato limpio, sin AI slop y sin (antes)/(después)', () => {
    render(<AuditoriaTable initialData={mockData} />)

    const botonesDetalle = screen.getAllByRole('button', { name: /ver detalle/i })
    expect(botonesDetalle).toHaveLength(2)

    fireEvent.click(botonesDetalle[0])

    expect(screen.getByText('Modificación de registro')).toBeInTheDocument()
    expect(screen.queryByText(/antes vs\. después/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/\(antes\)/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/\(después\)/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/inspección de la entidad/i)).not.toBeInTheDocument()

    expect(screen.getByText('Estado previo')).toBeInTheDocument()
    expect(screen.getByText('Estado resultante')).toBeInTheDocument()

    expect(screen.getAllByText('usuario')).toHaveLength(2)
    expect(screen.getAllByText(/user-123/i)).toHaveLength(2)

    fireEvent.click(screen.getByRole('button', { name: /cerrar/i }))

    expect(screen.queryByText('Modificación de registro')).not.toBeInTheDocument()
  })

  it('muestra estado vacío cuando no existen registros de auditoría', () => {
    render(
      <AuditoriaTable
        initialData={{ items: [], total: 0, pagina: 1, limite: 10, totalPaginas: 0 }}
      />
    )

    expect(screen.getByText(/no hay eventos de auditoría/i)).toBeInTheDocument()
  })
})
