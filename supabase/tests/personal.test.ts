import { describe, it, expect } from 'vitest'
import { setupTestDb, TEST_USERS, seedAuthAndProfile } from './pglite-harness'

describe('Esquema SQL: Vista Consolidada de Personal (PGlite)', () => {
  const { withTx } = setupTestDb()
  const { ADMIN_1, EDUCADOR_1, ESTUDIANTE_1 } = TEST_USERS

  it('vista_personal proyecta solo ADMINISTRATIVO y EDUCADOR leyendo activo desde auth.users', async () => {
    await withTx(async (tx) => {
      await seedAuthAndProfile(tx, {
        id: ADMIN_1,
        email: 'admin@siga.edu.co',
        username: 'admin1',
        documento: '2001001',
        rol: 'ADMINISTRATIVO',
        activo: false,
      })
      await seedAuthAndProfile(tx, {
        id: EDUCADOR_1,
        email: 'edu@siga.edu.co',
        username: 'edu1',
        documento: '2001002',
        rol: 'EDUCADOR',
        activo: true,
      })
      await seedAuthAndProfile(tx, {
        id: ESTUDIANTE_1,
        email: 'est@siga.edu.co',
        username: 'est1',
        documento: '2001003',
        rol: 'ESTUDIANTE',
      })

      const { rows } = await tx.query<{ id_usuario: string; rol: string; activo: boolean }>(
        `SELECT id_usuario, rol, activo FROM public.vista_personal ORDER BY numero_documento`
      )

      expect(rows).toEqual([
        { id_usuario: ADMIN_1, rol: 'ADMINISTRATIVO', activo: false },
        { id_usuario: EDUCADOR_1, rol: 'EDUCADOR', activo: true },
      ])
    })
  })

  it('blinda vista_personal con security_invoker y restringe SELECT exclusivamente a service_role', async () => {
    await withTx(async (tx) => {
      const { rows: opts } = await tx.query<{ reloptions: string[] | null }>(
        `SELECT c.reloptions
         FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace
         WHERE c.relname = 'vista_personal' AND n.nspname = 'public'`
      )
      expect(opts[0]?.reloptions).toContain('security_invoker=true')

      const { rows: privs } = await tx.query<{
        anon_select: boolean
        auth_select: boolean
        service_select: boolean
      }>(
        `SELECT 
           has_table_privilege('anon', 'public.vista_personal', 'SELECT') AS anon_select,
           has_table_privilege('authenticated', 'public.vista_personal', 'SELECT') AS auth_select,
           has_table_privilege('service_role', 'public.vista_personal', 'SELECT') AS service_select`
      )

      expect(privs[0]?.anon_select).toBe(false)
      expect(privs[0]?.auth_select).toBe(false)
      expect(privs[0]?.service_select).toBe(true)
    })
  })
})
