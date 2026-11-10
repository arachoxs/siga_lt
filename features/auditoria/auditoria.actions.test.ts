import { describe, it, expect, vi } from 'vitest'
import { listAuditoriaAction } from './auditoria.actions'
import { RegistroAuditoria } from './auditoria.schemas'
import * as serverClient from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

function mockSupabase(estadoInicial: {
  rolUsuarioActual?: string | null
  idUsuarioActual?: string | null
  registrosAuditoria?: RegistroAuditoria[]
  totalRegistros?: number
} = {}) {
  const rolUsuarioActual =
    estadoInicial.rolUsuarioActual !== undefined
      ? estadoInicial.rolUsuarioActual
      : 'SUPERADMINISTRADOR'
  const idUsuarioActual =
    estadoInicial.idUsuarioActual !== undefined
      ? estadoInicial.idUsuarioActual
      : 'superadmin-sesion-id'

  const serverSupabaseMock = {
    auth: {
      getUser: vi.fn(async () => ({
        data: {
          user: rolUsuarioActual
            ? {
                id: idUsuarioActual,
                app_metadata: { rol: rolUsuarioActual },
              }
            : null,
        },
        error: null,
      })),
    },
    from: vi.fn((table: string) => {
      if (table === 'registro_auditoria') {
        let fromIndex = 0
        let toIndex = 9

        const queryBuilder = {
          order: vi.fn().mockReturnThis(),
          range: vi.fn((from: number, to: number) => {
            fromIndex = from
            toIndex = to
            return queryBuilder
          }),
          then<TResult = { data: RegistroAuditoria[]; count: number; error: null | { message: string } }>(
            onfulfilled?: (value: { data: RegistroAuditoria[]; count: number; error: null | { message: string } }) => TResult | PromiseLike<TResult>
          ): Promise<TResult> {
            const list = estadoInicial.registrosAuditoria ?? []
            const data = list.slice(fromIndex, toIndex + 1)
            const count = estadoInicial.totalRegistros ?? list.length
            const result = { data, count, error: null }
            const promise = Promise.resolve(result)
            return onfulfilled ? promise.then(onfulfilled) : (promise as unknown as Promise<TResult>)
          },
        }
        return {
          select: vi.fn(() => queryBuilder),
        }
      }

      return {
        select: vi.fn(),
      }
    }),
  }

  vi.mocked(serverClient.createClient).mockResolvedValue(
    serverSupabaseMock as unknown as Awaited<ReturnType<typeof serverClient.createClient>>
  )

  return serverSupabaseMock
}

describe('listAuditoriaAction', () => {
  it('retorna el listado de auditoría ordenado cronológicamente con paginación', async () => {
    const registrosMock: RegistroAuditoria[] = Array.from({ length: 15 }, (_, i) => ({
      id_auditoria: i + 1,
      tabla_afectada: 'usuario',
      operacion: (i % 2 === 0 ? 'INSERT' : 'UPDATE') as 'INSERT' | 'UPDATE',
      id_registro: `user-${i + 1}`,
      datos_previos: i % 2 === 0 ? null : { nombre: 'Nombre Anterior' },
      datos_nuevos: { nombre: `Nombre ${i + 1}` },
      id_autor: 'b3c4d5e6-7890-4abc-def1-234567890abc',
      fecha_creacion: new Date(Date.now() - i * 60000).toISOString(),
    }))

    mockSupabase({
      rolUsuarioActual: 'SUPERADMINISTRADOR',
      registrosAuditoria: registrosMock,
      totalRegistros: 15,
    })

    const result = await listAuditoriaAction({ pagina: 2, limite: 10 })

    expect(result).toEqual({
      success: true,
      data: {
        items: registrosMock.slice(10, 15),
        total: 15,
        pagina: 2,
        limite: 10,
        totalPaginas: 2,
      },
    })
  })

  it('incluye fecha/hora, autor, entidad afectada, tipo de operación y datos previos/nuevos para cada registro', async () => {
    const registroCompleto: RegistroAuditoria = {
      id_auditoria: 1,
      tabla_afectada: 'usuario',
      operacion: 'UPDATE',
      id_registro: 'user-uuid-1234',
      datos_previos: { nombre: 'Nombre Anterior', activo: true },
      datos_nuevos: { nombre: 'Nombre Nuevo', activo: false },
      id_autor: 'b3c4d5e6-7890-4abc-def1-234567890abc',
      fecha_creacion: '2026-11-10T17:00:00.000Z',
    }

    mockSupabase({
      rolUsuarioActual: 'SUPERADMINISTRADOR',
      registrosAuditoria: [registroCompleto],
      totalRegistros: 1,
    })

    const result = await listAuditoriaAction({ pagina: 1, limite: 10 })

    expect(result.success).toBe(true)
    if (result.success && result.data) {
      const item = result.data.items[0]
      expect(item.id_auditoria).toBe(1)
      expect(item.tabla_afectada).toBe('usuario')
      expect(item.operacion).toBe('UPDATE')
      expect(item.id_registro).toBe('user-uuid-1234')
      expect(item.datos_previos).toEqual({ nombre: 'Nombre Anterior', activo: true })
      expect(item.datos_nuevos).toEqual({ nombre: 'Nombre Nuevo', activo: false })
      expect(item.id_autor).toBe('b3c4d5e6-7890-4abc-def1-234567890abc')
      expect(item.fecha_creacion).toBe('2026-11-10T17:00:00.000Z')
    }
  })

  it('rechaza la consulta si el usuario no está autenticado', async () => {
    mockSupabase({
      rolUsuarioActual: null,
      idUsuarioActual: null,
    })

    const result = await listAuditoriaAction({ pagina: 1, limite: 10 })

    expect(result).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })
  })

  it.each(['ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'])(
    'deniega el acceso si el rol es %s',
    async (rolNoAutorizado) => {
      mockSupabase({
        rolUsuarioActual: rolNoAutorizado,
      })

      const result = await listAuditoriaAction({ pagina: 1, limite: 10 })

      expect(result).toEqual({
        success: false,
        error: 'No tiene permisos para consultar el historial de auditoría.',
      })
    }
  )
})
