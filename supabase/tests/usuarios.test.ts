import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import {
  createMigratedTestDb,
  withRollback,
  seedAuthAndProfile,
  expectSqlError,
} from './pglite-harness'

const ESTUDIANTE_1 = '33333333-3333-4333-8333-333333333333'

describe('Esquema SQL: Usuarios y Direcciones (PGlite)', () => {
  let pg: PGlite

  beforeAll(async () => {
    pg = await createMigratedTestDb()
  })

  afterAll(async () => {
    await pg?.close()
  })

  it('exige vínculo 1:1 con auth.users y valida chk_usuario_origen para Colombia vs extranjero', async () => {
    await withRollback(pg, async (tx) => {
      await expectSqlError(
        tx,
        `INSERT INTO public.usuario (
          id_usuario, tipo_documento, numero_documento,
          nombre, apellidos, fecha_nacimiento, genero, pais_origen, ciudad_origen
        ) VALUES (
          gen_random_uuid(), 'CC', '999999999',
          'Test', 'Invalido', '2000-01-01', 'OTRO', 'Colombia', 'Pereira'
        )`
      )

      const uidCol = 'aaaaaaa1-1111-4111-8111-111111111111'
      const uidExt = 'aaaaaaa2-2222-4222-8222-222222222222'
      await tx.query(
        `INSERT INTO auth.users (id, email) VALUES ($1, 'col@test.co'), ($2, 'ext@test.co')`,
        [uidCol, uidExt]
      )

      await expectSqlError(
        tx,
        `INSERT INTO public.usuario (
          id_usuario, tipo_documento, numero_documento,
          nombre, apellidos, fecha_nacimiento, genero, pais_origen, ciudad_origen
        ) VALUES ($1, 'CC', '10881', 'Juan', 'P', '2000-01-01', 'MASCULINO', 'Colombia', NULL)`,
        [uidCol],
        /chk_usuario_origen/
      )

      await expect(
        tx.query(
          `INSERT INTO public.usuario (
            id_usuario, tipo_documento, numero_documento,
            nombre, apellidos, fecha_nacimiento, genero, pais_origen, ciudad_origen
          ) VALUES ($1, 'CE', '10882', 'Jean', 'D', '2000-01-01', 'MASCULINO', 'Francia', NULL)`,
          [uidExt]
        )
      ).resolves.toBeDefined()
    })
  })

  it('elimina la columna nombre_de_usuario de usuario y vista_personal permitiendo perfiles sin este campo', async () => {
    await withRollback(pg, async (tx) => {
      const { rows: colUsuario } = await tx.query<{ column_name: string }>(
        `SELECT column_name FROM information_schema.columns 
         WHERE table_schema = 'public' AND table_name = 'usuario' AND column_name = 'nombre_de_usuario'`
      )
      expect(colUsuario).toHaveLength(0)

      const { rows: colVista } = await tx.query<{ column_name: string }>(
        `SELECT column_name FROM information_schema.columns 
         WHERE table_schema = 'public' AND table_name = 'vista_personal' AND column_name = 'nombre_de_usuario'`
      )
      expect(colVista).toHaveLength(0)
    })
  })

  it('garantiza relación 1:0..1 en direccion y código de indicador único por programa', async () => {
    await withRollback(pg, async (tx) => {
      await seedAuthAndProfile(tx, {
        id: ESTUDIANTE_1,
        email: 'est1@siga.edu.co',
        username: 'est1',
        documento: '1001001',
        rol: 'ESTUDIANTE',
      })

      await tx.query(
        `INSERT INTO public.direccion (id_usuario, departamento, municipio, barrio, direccion)
         VALUES ($1, 'Risaralda', 'Pereira', 'Centro', 'Cra 10 #16-40')`,
        [ESTUDIANTE_1]
      )

      await expectSqlError(
        tx,
        `INSERT INTO public.direccion (id_usuario, departamento, municipio, barrio, direccion)
         VALUES ($1, 'Risaralda', 'Pereira', 'Cuba', 'Calle 70')`,
        [ESTUDIANTE_1]
      )

      const prog = await tx.query<{ id_programa: number }>(
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Teatro', 'Formación escénica') RETURNING id_programa`
      )
      const idPrograma = prog.rows[0].id_programa

      await tx.query(
        `INSERT INTO public.indicador (id_programa, codigo, nombre) VALUES ($1, 'IND-01', 'Expresión')`,
        [idPrograma]
      )

      await expectSqlError(
        tx,
        `INSERT INTO public.indicador (id_programa, codigo, nombre) VALUES ($1, 'IND-01', 'Duplicado')`,
        [idPrograma]
      )
    })
  })
})
