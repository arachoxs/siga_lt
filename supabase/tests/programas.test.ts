import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import {
  createMigratedTestDb,
  withRollback,
  expectSqlError,
} from './pglite-harness'

describe('Esquema SQL: Programas Académicos (PGlite)', () => {
  let pg: PGlite

  beforeAll(async () => {
    pg = await createMigratedTestDb()
  })

  afterAll(async () => {
    await pg?.close()
  })

  it('valida restricciones de edad (1 a 120 y min <= max) en programa_academico', async () => {
    await withRollback(pg, async (tx) => {
      // 1. Inserción válida con rango completo y requisitos adicionales
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima, requisitos_adicionales)
           VALUES ('Danza Folclórica', 'Iniciación al baile', 6, 12, 'Ropa cómoda')`
        )
      ).resolves.toBeDefined()

      // 2. Inserción válida con límites opcionales (solo mínima o solo máxima)
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
           VALUES ('Taller Adultos', 'Pintura avanzada', 18, NULL)`
        )
      ).resolves.toBeDefined()

      // 3. Rechaza edad_minima menor a 1
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
         VALUES ('Estimulación Temprana', 'Bebés', 0, 3)`,
        [],
        /chk_programa_academico_edades/
      )

      // 4. Rechaza edad_maxima mayor a 120
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
         VALUES ('Música Universal', 'Canto', 10, 121)`,
        [],
        /chk_programa_academico_edades/
      )

      // 5. Rechaza edad_maxima menor a edad_minima
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
         VALUES ('Teatro Infantil', 'Actuación', 15, 8)`,
        [],
        /chk_programa_academico_edades/
      )
    })
  })

  it('garantiza unicidad del nombre de programa_academico insensible a mayúsculas, tildes y espacios redundantes', async () => {
    await withRollback(pg, async (tx) => {
      await tx.query(
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Iniciación a la Música', 'Fundamentos musicales')`
      )

      // 1. Rechaza coincidencia exacta
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Iniciación a la Música', 'Otra descripcion')`,
        [],
        /uq_programa_academico_nombre/
      )

      // 2. Rechaza coincidencia insensible a mayúsculas y minúsculas
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('iniciacion a la musica', 'Otra descripcion')`,
        [],
        /uq_programa_academico_nombre/
      )

      // 3. Rechaza coincidencia con tildes vs sin tildes y espacios redundantes
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('   INICIACION   A  LA MÚSICA   ', 'Otra descripcion')`,
        [],
        /uq_programa_academico_nombre/
      )
    })
  })
})
