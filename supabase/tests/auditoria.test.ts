import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import {
  createMigratedTestDb,
  withRollback,
  seedAuthAndProfile,
  authenticateAs,
  expectSqlError,
} from './pglite-harness'

const ADMIN_1 = '55555555-5555-4555-8555-555555555555'
const SUPERADMIN_1 = '66666666-6666-4666-8666-666666666666'

describe('Esquema SQL: Registro de Auditoría y Trazabilidad (PGlite)', () => {
  let pg: PGlite

  beforeAll(async () => {
    pg = await createMigratedTestDb()
  })

  afterAll(async () => {
    await pg?.close()
  })

  it('registra auditoría automática e impide UPDATE o DELETE sobre registro_auditoria', async () => {
    await withRollback(pg, async (tx) => {
      const {
        rows: [prog],
      } = await tx.query<{ id_programa: number }>(
        `INSERT INTO public.programa_academico (nombre, descripcion) VALUES ('Coros', 'Canto coral') RETURNING id_programa`
      )

      const { rows: logs } = await tx.query<{
        tabla_afectada: string
        operacion: string
        id_registro: string
      }>(
        `SELECT tabla_afectada, operacion, id_registro FROM public.registro_auditoria
         WHERE tabla_afectada = 'programa_academico' AND id_registro = $1`,
        [String(prog.id_programa)]
      )
      expect(logs).toEqual([
        {
          tabla_afectada: 'programa_academico',
          operacion: 'INSERT',
          id_registro: String(prog.id_programa),
        },
      ])

      await expectSqlError(
        tx,
        `DELETE FROM public.registro_auditoria WHERE id_registro = $1`,
        [String(prog.id_programa)],
        /inmutables/i
      )

      await expectSqlError(
        tx,
        `UPDATE public.registro_auditoria SET operacion = 'DELETE' WHERE id_registro = $1`,
        [String(prog.id_programa)],
        /inmutables/i
      )
    })
  })

  it('restringe la lectura de registro_auditoria exclusivamente a SUPERADMINISTRADOR', async () => {
    await withRollback(pg, async (tx) => {
      await seedAuthAndProfile(tx, {
        id: ADMIN_1,
        email: 'admin@siga.edu.co',
        username: 'admin1',
        documento: '6001001',
        rol: 'ADMINISTRATIVO',
      })
      await seedAuthAndProfile(tx, {
        id: SUPERADMIN_1,
        email: 'super@siga.edu.co',
        username: 'super1',
        documento: '6001002',
        rol: 'SUPERADMINISTRADOR',
      })

      await authenticateAs(tx, { id: ADMIN_1, rol: 'ADMINISTRATIVO' })
      const vistaAdmin = await tx.query(`SELECT id_auditoria FROM public.registro_auditoria`)
      expect(vistaAdmin.rows).toHaveLength(0)

      await authenticateAs(tx, { id: SUPERADMIN_1, rol: 'SUPERADMINISTRADOR' })
      const vistaSuperadmin = await tx.query(`SELECT id_auditoria FROM public.registro_auditoria`)
      expect(vistaSuperadmin.rows.length).toBeGreaterThan(0)
    })
  })
})
