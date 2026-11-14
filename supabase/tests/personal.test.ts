import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import {
  createMigratedTestDb,
  withRollback,
  seedAuthAndProfile,
} from './pglite-harness'

const EDUCADOR_1 = '11111111-1111-4111-8111-111111111111'
const ESTUDIANTE_1 = '33333333-3333-4333-8333-333333333333'
const ADMIN_1 = '55555555-5555-4555-8555-555555555555'

describe('Esquema SQL: Vista Consolidada de Personal (PGlite)', () => {
  let pg: PGlite

  beforeAll(async () => {
    pg = await createMigratedTestDb()
  })

  afterAll(async () => {
    await pg?.close()
  })

  it('vista_personal proyecta solo ADMINISTRATIVO y EDUCADOR leyendo activo desde auth.users', async () => {
    await withRollback(pg, async (tx) => {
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
    await withRollback(pg, async (tx) => {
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
