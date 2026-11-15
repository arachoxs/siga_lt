import { describe, it, expect } from 'vitest'
import {
  setupTestDb,
  TEST_USERS,
  seedAuthAndProfile,
  expectSqlError,
} from './pglite-harness'

describe('Esquema SQL: RPC Consolidada de Personal obtener_personal (PGlite)', () => {
  const { withTx } = setupTestDb()
  const { ADMIN_1, EDUCADOR_1, ESTUDIANTE_1 } = TEST_USERS

  it('ejecutada como service_role sin acceso directo a auth.users, filtra, ordena y pagina correctamente', async () => {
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

      // Reproducir aislamiento real de Supabase Cloud sobre auth.users
      await tx.query(
        `REVOKE ALL ON TABLE auth.users FROM PUBLIC, anon, authenticated, service_role`
      )
      await tx.query(`SET LOCAL ROLE service_role`)

      // Demostrar que service_role NO puede leer auth.users directamente (evita falsos positivos)
      await expectSqlError(
        tx,
        `SELECT id FROM auth.users LIMIT 1`,
        [],
        /permission denied/i
      )

      // La RPC SECURITY DEFINER sí debe responder para service_role
      const {
        rows: [page1],
      } = await tx.query<{
        items: Array<{ id_usuario: string; rol: string; activo: boolean }>
        total_count: number
      }>(
        `SELECT items, total_count
         FROM public.obtener_personal(1, 0)`
      )

      const {
        rows: [page2],
      } = await tx.query<{
        items: Array<{ id_usuario: string; rol: string; activo: boolean }>
        total_count: number
      }>(
        `SELECT items, total_count
         FROM public.obtener_personal(1, 1)`
      )

      expect(page1?.items).toHaveLength(1)
      expect(page2?.items).toHaveLength(1)
      expect(page1?.total_count).toBe(2)
      expect(page2?.total_count).toBe(2)

      // Ambos registros deben corresponder solo a ADMINISTRATIVO y EDUCADOR (sin ESTUDIANTE_1)
      const combined = [...(page1?.items ?? []), ...(page2?.items ?? [])]
        .map((u) => ({ id_usuario: u.id_usuario, rol: u.rol, activo: u.activo }))
        .sort((a, b) => a.rol.localeCompare(b.rol))
      expect(combined).toEqual([
        { id_usuario: ADMIN_1, rol: 'ADMINISTRATIVO', activo: false },
        { id_usuario: EDUCADOR_1, rol: 'EDUCADOR', activo: true },
      ])
    })
  })

  it('elimina vista_personal, fija SECURITY DEFINER + search_path y bloquea en ejecución real a anon y authenticated', async () => {
    await withTx(async (tx) => {
      // 1. Verificar que la vista legada ya no existe
      const { rows: viewCheck } = await tx.query<{ oid: string | null }>(
        `SELECT to_regclass('public.vista_personal')::text AS oid`
      )
      expect(viewCheck[0]?.oid).toBeNull()

      // 2. Verificar metadatos de seguridad de la función (0011_function_search_path_mutable)
      const { rows: fnMeta } = await tx.query<{
        prosecdef: boolean
        proconfig: string[] | null
      }>(
        `SELECT p.prosecdef, p.proconfig
         FROM pg_proc p
         JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = 'obtener_personal'`
      )
      expect(fnMeta[0]?.prosecdef).toBe(true)
      expect(
        fnMeta[0]?.proconfig?.some((cfg) => cfg.startsWith('search_path='))
      ).toBe(true)

      // 3. Verificar privilegios efectivos en catálogo (incluye herencia de PUBLIC)
      const { rows: privs } = await tx.query<{
        anon_exec: boolean
        auth_exec: boolean
        service_exec: boolean
      }>(
        `SELECT
           has_function_privilege('anon', 'public.obtener_personal(integer, integer)', 'EXECUTE') AS anon_exec,
           has_function_privilege('authenticated', 'public.obtener_personal(integer, integer)', 'EXECUTE') AS auth_exec,
           has_function_privilege('service_role', 'public.obtener_personal(integer, integer)', 'EXECUTE') AS service_exec`
      )
      expect(privs[0]).toEqual({
        anon_exec: false,
        auth_exec: false,
        service_exec: true,
      })

      // 4. Ejecución real denegada para anon y authenticated
      for (const role of ['anon', 'authenticated'] as const) {
        await tx.exec(`SET LOCAL ROLE ${role};`)
        await expectSqlError(
          tx,
          `SELECT * FROM public.obtener_personal()`,
          [],
          /permission denied/i
        )
      }
    })
  })
})
