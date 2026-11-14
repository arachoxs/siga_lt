import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import {
  createMigratedTestDb,
  withRollback,
  seedAuthAndProfile,
  authenticateAs,
} from './pglite-harness'

const EDUCADOR_1 = '11111111-1111-4111-8111-111111111111'

describe('Esquema SQL: Funciones RPC de Autenticación (PGlite)', () => {
  let pg: PGlite

  beforeAll(async () => {
    pg = await createMigratedTestDb()
  })

  afterAll(async () => {
    await pg?.close()
  })

  it('RPC completar_activacion_cuenta apaga primer_ingreso solo para el usuario autenticado', async () => {
    await withRollback(pg, async (tx) => {
      await seedAuthAndProfile(tx, {
        id: EDUCADOR_1,
        email: 'edu@siga.edu.co',
        username: 'edu1',
        documento: '3001001',
        rol: 'EDUCADOR',
        primer_ingreso: true,
      })

      await authenticateAs(tx, { id: EDUCADOR_1, rol: 'EDUCADOR' })
      await tx.query(`SELECT public.completar_activacion_cuenta()`)

      await tx.exec('RESET ROLE;')
      const { rows } = await tx.query<{ primer_ingreso: boolean }>(
        `SELECT (raw_app_meta_data -> 'primer_ingreso')::boolean AS primer_ingreso
         FROM auth.users WHERE id = $1`,
        [EDUCADOR_1]
      )
      expect(rows[0].primer_ingreso).toBe(false)
    })
  })
})
