import { describe, it, expect } from 'vitest'
import { setupActionTest } from '@/test/action-harness'
import type { Database } from '@/lib/supabase/database.types'
import { listAuditoriaAction } from './auditoria.actions'

type RegistroAuditoriaRow = Database['public']['Tables']['registro_auditoria']['Row']

function crearRegistro(override: Partial<RegistroAuditoriaRow> = {}): RegistroAuditoriaRow {
  return {
    id_auditoria: 1,
    tabla_afectada: 'usuario',
    operacion: 'INSERT',
    id_registro: 'user-1',
    datos_previos: null,
    datos_nuevos: { nombre: 'Carlos' },
    id_autor: 'b3c4d5e6-7890-4abc-def1-234567890abc',
    fecha_creacion: '2026-11-10T17:00:00.000Z',
    ...override,
  }
}

describe('listAuditoriaAction', () => {
  it('retorna el listado de auditoría ordenado cronológicamente (más reciente primero) con paginación', async () => {
    // Sembrados intencionalmente fuera de orden para validar el ordenamiento descendente real
    const baseMs = Date.parse('2026-11-10T17:00:00.000Z')
    const desordenados: RegistroAuditoriaRow[] = [
      crearRegistro({ id_auditoria: 1, fecha_creacion: new Date(baseMs - 120_000).toISOString() }),
      crearRegistro({ id_auditoria: 3, fecha_creacion: new Date(baseMs).toISOString() }),
      crearRegistro({ id_auditoria: 2, fecha_creacion: new Date(baseMs - 60_000).toISOString() }),
      ...Array.from({ length: 12 }, (_, i) =>
        crearRegistro({
          id_auditoria: i + 4,
          fecha_creacion: new Date(baseMs - (i + 3) * 60_000).toISOString(),
        })
      ),
    ]

    setupActionTest({
      session: { rol: 'SUPERADMINISTRADOR' },
      seed: { registro_auditoria: desordenados },
    })

    const pagina1 = await listAuditoriaAction({ pagina: 1, limite: 2 })
    expect(pagina1.success).toBe(true)
    if (pagina1.success && pagina1.data) {
      expect(pagina1.data.items.map((r) => r.id_auditoria)).toEqual([3, 2])
      expect(pagina1.data.total).toBe(15)
      expect(pagina1.data.totalPaginas).toBe(8)
    }

    const pagina2 = await listAuditoriaAction({ pagina: 2, limite: 10 })
    expect(pagina2.success).toBe(true)
    if (pagina2.success && pagina2.data) {
      expect(pagina2.data.items).toHaveLength(5)
      expect(pagina2.data.pagina).toBe(2)
      expect(pagina2.data.totalPaginas).toBe(2)
    }
  })

  it('incluye fecha/hora, autor, entidad afectada, tipo de operación y datos previos/nuevos para cada registro', async () => {
    const registroCompleto = crearRegistro({
      id_auditoria: 1,
      tabla_afectada: 'usuario',
      operacion: 'UPDATE',
      id_registro: 'user-uuid-1234',
      datos_previos: { nombre: 'Nombre Anterior', activo: true },
      datos_nuevos: { nombre: 'Nombre Nuevo', activo: false },
      id_autor: 'b3c4d5e6-7890-4abc-def1-234567890abc',
      fecha_creacion: '2026-11-10T17:00:00.000Z',
    })

    setupActionTest({
      session: { rol: 'SUPERADMINISTRADOR' },
      seed: { registro_auditoria: [registroCompleto] },
    })

    const result = await listAuditoriaAction({ pagina: 1, limite: 10 })

    expect(result).toEqual({
      success: true,
      data: {
        items: [registroCompleto],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      },
    })
  })

  it('rechaza la consulta si el usuario no está autenticado', async () => {
    setupActionTest({ session: null })

    const result = await listAuditoriaAction({ pagina: 1, limite: 10 })

    expect(result).toEqual({
      success: false,
      error: expect.stringMatching(/sesión/i),
    })
  })

  it.each(['ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'] as const)(
    'deniega el acceso si el rol es %s',
    async (rolNoAutorizado) => {
      setupActionTest({ session: { rol: rolNoAutorizado } })

      const result = await listAuditoriaAction({ pagina: 1, limite: 10 })

      expect(result).toEqual({
        success: false,
        error: expect.stringMatching(/permisos/i),
      })
    }
  )
})
