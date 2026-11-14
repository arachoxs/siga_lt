import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import {
  createMigratedTestDb,
  withRollback,
  seedAuthAndProfile,
  authenticateAs,
  expectSqlError,
} from './pglite-harness'

const EDUCADOR_1 = '11111111-1111-4111-8111-111111111111'
const EDUCADOR_2 = '22222222-2222-4222-8222-222222222222'
const ESTUDIANTE_1 = '33333333-3333-4333-8333-333333333333'
const ESTUDIANTE_2 = '44444444-4444-4444-8444-444444444444'

describe('Esquema SQL: Oferta Académica, Matrículas y Evaluaciones (PGlite)', () => {
  let pg: PGlite

  beforeAll(async () => {
    pg = await createMigratedTestDb()
  })

  afterAll(async () => {
    await pg?.close()
  })

  it('valida cupo/fechas en grupo, matrícula única, PK compuesta en asistencia y rango 1..4 en nota', async () => {
    await withRollback(pg, async (tx) => {
      await seedAuthAndProfile(tx, {
        id: ESTUDIANTE_1,
        email: 'est1@siga.edu.co',
        username: 'est1',
        documento: '1001001',
        rol: 'ESTUDIANTE',
      })
      await seedAuthAndProfile(tx, {
        id: EDUCADOR_1,
        email: 'edu1@siga.edu.co',
        username: 'edu1',
        documento: '1001002',
        rol: 'EDUCADOR',
      })

      const {
        rows: [prog],
      } = await tx.query<{ id_programa: number }>(
        `INSERT INTO public.programa_academico (nombre, descripcion) VALUES ('Danza', 'Danza') RETURNING id_programa`
      )
      const {
        rows: [ind],
      } = await tx.query<{ id_indicador: number }>(
        `INSERT INTO public.indicador (id_programa, codigo, nombre) VALUES ($1, 'D-01', 'Ritmo') RETURNING id_indicador`,
        [prog.id_programa]
      )

      await expectSqlError(
        tx,
        `INSERT INTO public.grupo (id_programa, codigo_grupo, cupo_maximo, fecha_inicio, fecha_finalizacion, fecha_limite_inscripcion)
         VALUES ($1, 'DAN-FAIL', 0, '2026-03-01', '2026-06-30', '2026-02-28')`,
        [prog.id_programa]
      )

      const {
        rows: [grupo],
      } = await tx.query<{ id_grupo: number }>(
        `INSERT INTO public.grupo (id_programa, codigo_grupo, cupo_maximo, fecha_inicio, fecha_finalizacion, fecha_limite_inscripcion)
         VALUES ($1, 'DAN-01', 25, '2026-03-01', '2026-06-30', '2026-02-28') RETURNING id_grupo`,
        [prog.id_programa]
      )

      const {
        rows: [mat],
      } = await tx.query<{ id_matricula: number }>(
        `INSERT INTO public.matricula (id_estudiante, id_grupo, fecha_inscripcion)
         VALUES ($1, $2, '2026-02-15') RETURNING id_matricula`,
        [ESTUDIANTE_1, grupo.id_grupo]
      )

      await expectSqlError(
        tx,
        `INSERT INTO public.matricula (id_estudiante, id_grupo, fecha_inscripcion) VALUES ($1, $2, '2026-02-16')`,
        [ESTUDIANTE_1, grupo.id_grupo]
      )

      const {
        rows: [clase],
      } = await tx.query<{ id_clase: number }>(
        `INSERT INTO public.clase (id_grupo, id_educador, fecha, hora_inicio, hora_finalizacion)
         VALUES ($1, $2, '2026-03-05', '14:00:00', '16:00:00') RETURNING id_clase`,
        [grupo.id_grupo, EDUCADOR_1]
      )

      await tx.query(
        `INSERT INTO public.asistencia (id_matricula, id_clase, asistio) VALUES ($1, $2, true)`,
        [mat.id_matricula, clase.id_clase]
      )

      await expectSqlError(
        tx,
        `INSERT INTO public.asistencia (id_matricula, id_clase, asistio) VALUES ($1, $2, false)`,
        [mat.id_matricula, clase.id_clase]
      )

      await expectSqlError(
        tx,
        `INSERT INTO public.nota (id_matricula, id_indicador, id_educador, calificacion_cualitativa)
         VALUES ($1, $2, $3, 5)`,
        [mat.id_matricula, ind.id_indicador, EDUCADOR_1]
      )
    })
  })

  it('restringe a un EDUCADOR a gestionar clases y notas únicamente en sus grupos asignados', async () => {
    await withRollback(pg, async (tx) => {
      await seedAuthAndProfile(tx, {
        id: EDUCADOR_1,
        email: 'edu1@siga.edu.co',
        username: 'edu1',
        documento: '4001001',
        rol: 'EDUCADOR',
      })
      await seedAuthAndProfile(tx, {
        id: EDUCADOR_2,
        email: 'edu2@siga.edu.co',
        username: 'edu2',
        documento: '4001002',
        rol: 'EDUCADOR',
      })
      await seedAuthAndProfile(tx, {
        id: ESTUDIANTE_1,
        email: 'est1@siga.edu.co',
        username: 'est1',
        documento: '4001003',
        rol: 'ESTUDIANTE',
      })

      const {
        rows: [prog],
      } = await tx.query<{ id_programa: number }>(
        `INSERT INTO public.programa_academico (nombre, descripcion) VALUES ('Música', 'Música') RETURNING id_programa`
      )
      const {
        rows: [ind],
      } = await tx.query<{ id_indicador: number }>(
        `INSERT INTO public.indicador (id_programa, codigo, nombre) VALUES ($1, 'M-01', 'Afinación') RETURNING id_indicador`,
        [prog.id_programa]
      )
      const {
        rows: [grupoPropio],
      } = await tx.query<{ id_grupo: number }>(
        `INSERT INTO public.grupo (id_programa, codigo_grupo, cupo_maximo, fecha_inicio, fecha_finalizacion, fecha_limite_inscripcion)
         VALUES ($1, 'MUS-01', 20, '2026-03-01', '2026-06-30', '2026-02-28') RETURNING id_grupo`,
        [prog.id_programa]
      )
      const {
        rows: [grupoAjeno],
      } = await tx.query<{ id_grupo: number }>(
        `INSERT INTO public.grupo (id_programa, codigo_grupo, cupo_maximo, fecha_inicio, fecha_finalizacion, fecha_limite_inscripcion)
         VALUES ($1, 'MUS-02', 20, '2026-03-01', '2026-06-30', '2026-02-28') RETURNING id_grupo`,
        [prog.id_programa]
      )

      await tx.query(`INSERT INTO public.educador_grupo (id_educador, id_grupo) VALUES ($1, $2)`, [
        EDUCADOR_1,
        grupoPropio.id_grupo,
      ])
      await tx.query(`INSERT INTO public.educador_grupo (id_educador, id_grupo) VALUES ($1, $2)`, [
        EDUCADOR_2,
        grupoAjeno.id_grupo,
      ])

      const {
        rows: [matPropia],
      } = await tx.query<{ id_matricula: number }>(
        `INSERT INTO public.matricula (id_estudiante, id_grupo, fecha_inscripcion) VALUES ($1, $2, '2026-02-15') RETURNING id_matricula`,
        [ESTUDIANTE_1, grupoPropio.id_grupo]
      )
      const {
        rows: [matAjena],
      } = await tx.query<{ id_matricula: number }>(
        `INSERT INTO public.matricula (id_estudiante, id_grupo, fecha_inscripcion) VALUES ($1, $2, '2026-02-15') RETURNING id_matricula`,
        [ESTUDIANTE_1, grupoAjeno.id_grupo]
      )

      await authenticateAs(tx, { id: EDUCADOR_1, rol: 'EDUCADOR' })

      await expect(
        tx.query(
          `INSERT INTO public.nota (id_matricula, id_indicador, id_educador, calificacion_cualitativa)
           VALUES ($1, $2, $3, 4)`,
          [matPropia.id_matricula, ind.id_indicador, EDUCADOR_1]
        )
      ).resolves.toBeDefined()

      await expectSqlError(
        tx,
        `INSERT INTO public.nota (id_matricula, id_indicador, id_educador, calificacion_cualitativa)
         VALUES ($1, $2, $3, 4)`,
        [matAjena.id_matricula, ind.id_indicador, EDUCADOR_1],
        /row-level security/i
      )
    })
  })

  it('permite auto-deserción del ESTUDIANTE pero bloquea alterar id_grupo o su documento de identidad', async () => {
    await withRollback(pg, async (tx) => {
      await seedAuthAndProfile(tx, {
        id: ESTUDIANTE_1,
        email: 'est1@siga.edu.co',
        username: 'est1',
        documento: '5001001',
        rol: 'ESTUDIANTE',
      })
      await seedAuthAndProfile(tx, {
        id: ESTUDIANTE_2,
        email: 'est2@siga.edu.co',
        username: 'est2',
        documento: '5001002',
        rol: 'ESTUDIANTE',
      })

      const {
        rows: [prog],
      } = await tx.query<{ id_programa: number }>(
        `INSERT INTO public.programa_academico (nombre, descripcion) VALUES ('Artes', 'Artes') RETURNING id_programa`
      )
      const {
        rows: [g1],
      } = await tx.query<{ id_grupo: number }>(
        `INSERT INTO public.grupo (id_programa, codigo_grupo, cupo_maximo, fecha_inicio, fecha_finalizacion, fecha_limite_inscripcion)
         VALUES ($1, 'ART-01', 20, '2026-03-01', '2026-06-30', '2026-02-28') RETURNING id_grupo`,
        [prog.id_programa]
      )
      const {
        rows: [g2],
      } = await tx.query<{ id_grupo: number }>(
        `INSERT INTO public.grupo (id_programa, codigo_grupo, cupo_maximo, fecha_inicio, fecha_finalizacion, fecha_limite_inscripcion)
         VALUES ($1, 'ART-02', 20, '2026-03-01', '2026-06-30', '2026-02-28') RETURNING id_grupo`,
        [prog.id_programa]
      )
      await tx.query(
        `INSERT INTO public.matricula (id_estudiante, id_grupo, fecha_inscripcion) VALUES ($1, $2, '2020-01-10')`,
        [ESTUDIANTE_2, g1.id_grupo]
      )

      await authenticateAs(tx, { id: ESTUDIANTE_1, rol: 'ESTUDIANTE' })

      const ajenas = await tx.query(`SELECT * FROM public.matricula`)
      expect(ajenas.rows).toHaveLength(0)

      const {
        rows: [miMat],
      } = await tx.query<{ id_matricula: number }>(
        `INSERT INTO public.matricula (id_estudiante, id_grupo, fecha_inscripcion)
         VALUES ($1, $2, '2020-01-10') RETURNING id_matricula`,
        [ESTUDIANTE_1, g1.id_grupo]
      )

      await expectSqlError(
        tx,
        `UPDATE public.matricula SET id_grupo = $1 WHERE id_matricula = $2`,
        [g2.id_grupo, miMat.id_matricula],
        /permisos/i
      )

      await tx.query(
        `UPDATE public.matricula SET fecha_desercion = CURRENT_DATE WHERE id_matricula = $1`,
        [miMat.id_matricula]
      )

      await expectSqlError(
        tx,
        `UPDATE public.usuario SET numero_documento = '9999999' WHERE id_usuario = $1`,
        [ESTUDIANTE_1],
        /permisos/i
      )
    })
  })
})
