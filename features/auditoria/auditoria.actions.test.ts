import { describe, it, expect, vi } from 'vitest'
import { listAuditoriaAction } from './auditoria.actions'
import { RegistroAuditoria } from './auditoria.schemas'
import * as adminClient from '@/lib/supabase/admin'
import * as serverClient from '@/lib/supabase/server'

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: vi.fn(),
}))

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
  }

  vi.mocked(serverClient.createClient).mockResolvedValue(
    serverSupabaseMock as unknown as Awaited<ReturnType<typeof serverClient.createClient>>
  )

  const supabaseMock = {
    server: serverSupabaseMock,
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

  vi.mocked(adminClient.createAdminClient).mockReturnValue(
    supabaseMock as unknown as ReturnType<typeof adminClient.createAdminClient>
  )

  return supabaseMock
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
})
