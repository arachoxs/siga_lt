import { describe, it, expect } from 'vitest'
import {
  setupTestDb,
  TEST_USERS,
  seedAuthAndProfile,
  authenticateAs,
  expectSqlError,
} from './pglite-harness'

describe('Esquema SQL: Registro de Auditoría y Trazabilidad (PGlite)', () => {
  const { withTx } = setupTestDb()
  const { ADMIN_1, SUPERADMIN_1 } = TEST_USERS

  it('registra auditoría automática e impide UPDATE o DELETE sobre registro_auditoria', async () => {
    await withTx(async (tx) => {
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
    await withTx(async (tx) => {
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
