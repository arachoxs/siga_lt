import { describe, it, expect } from 'vitest'
import {
  setupTestDb,
  expectSqlError,
} from './pglite-harness'

describe('Esquema SQL: Programas Académicos (PGlite)', () => {
  const { withTx } = setupTestDb()

  it('valida restricciones de edad (1 a 120, min <= max) y longitud de nombre en programa_academico', async () => {
    await withTx(async (tx) => {
      // 1. Inserciones válidas:
      // a) Rango completo con requisitos adicionales
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima, requisitos_adicionales)
           VALUES ('Danza Folclórica', 'Iniciación al baile', 6, 12, 'Ropa cómoda y zapatillas')`
        )
      ).resolves.toBeDefined()

      // b) Solo edad mínima
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
           VALUES ('Taller Adultos', 'Pintura avanzada', 18, NULL)`
        )
      ).resolves.toBeDefined()

      // c) Solo edad máxima
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
           VALUES ('Estimulación Infantil', 'Maternal', NULL, 5)`
        )
      ).resolves.toBeDefined()

      // d) Sin restricciones de edad (todo público)
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
           VALUES ('Coro General', 'Abierto a la comunidad', NULL, NULL)`
        )
      ).resolves.toBeDefined()

      // e) Límites frontera exactos válidos (1 y 120)
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
           VALUES ('Vida y Memoria', 'Artes integradas', 1, 120)`
        )
      ).resolves.toBeDefined()

      // f) Rango con min == max (ej. grupo exclusivo de 7 años)
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
           VALUES ('Club de 7 Años', 'Taller focalizado', 7, 7)`
        )
      ).resolves.toBeDefined()

      // 2. Inserciones inválidas por edad:
      // a) Rechaza edad_minima = 0 (menor a 1)
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
         VALUES ('Estimulación Cero', 'Bebés', 0, 3)`,
        [],
        /chk_programa_academico_edades/
      )

      // b) Rechaza edad_minima negativa
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
         VALUES ('Edad Negativa', 'Invalido', -1, 10)`,
        [],
        /chk_programa_academico_edades/
      )

      // c) Rechaza edad_maxima > 120
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
         VALUES ('Música Centenaria', 'Canto', 10, 121)`,
        [],
        /chk_programa_academico_edades/
      )

      // d) Rechaza edad_maxima menor a edad_minima
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion, edad_minima, edad_maxima)
         VALUES ('Teatro Invertido', 'Actuación', 15, 8)`,
        [],
        /chk_programa_academico_edades/
      )

      // 3. Inserciones inválidas por longitud efectiva de nombre:
      // Rechaza nombres con longitud menor a 3 caracteres tras trim
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('   AB   ', 'Nombre muy corto tras limpiar espacios')`,
        [],
        /chk_programa_academico_nombre_longitud/
      )
    })
  })

  it('garantiza unicidad del nombre de programa_academico insensible a mayúsculas, tildes y espacios redundantes', async () => {
    await withTx(async (tx) => {
      // 1. Programa base
      await tx.query(
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Iniciación a la Música', 'Fundamentos musicales')`
      )

      // 2. Rechaza coincidencia exacta
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Iniciación a la Música', 'Otra descripcion')`,
        [],
        /uq_programa_academico_nombre/
      )

      // 3. Rechaza coincidencia insensible a mayúsculas / minúsculas
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('INICIACIÓN A LA MÚSICA', 'Otra descripcion')`,
        [],
        /uq_programa_academico_nombre/
      )

      // 4. Rechaza coincidencia sin tildes
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Iniciacion a la Musica', 'Otra descripcion')`,
        [],
        /uq_programa_academico_nombre/
      )

      // 5. Rechaza coincidencia con espacios múltiples, tabs y extremos desalineados
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('   INICIACION   A  LA MÚSICA   ', 'Otra descripcion')`,
        [],
        /uq_programa_academico_nombre/
      )

      // 6. Rechaza coincidencia con diéresis vocálica (ü vs u)
      await tx.query(
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Lingüística Aplicada', 'Estudio del lenguaje')`
      )
      await expectSqlError(
        tx,
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Linguistica Aplicada', 'Colision sin dieresis')`,
        [],
        /uq_programa_academico_nombre/
      )

      // 7. PRESERVA LA Ñ: 'Diseño' != 'Diseno' (no deben colisionar porque la ñ es una letra distinta)
      await tx.query(
        `INSERT INTO public.programa_academico (nombre, descripcion)
         VALUES ('Diseño Gráfico', 'Arte visual')`
      )
      await expect(
        tx.query(
          `INSERT INTO public.programa_academico (nombre, descripcion)
           VALUES ('Diseno Grafico', 'Diferente programa sin la letra enye')`
        )
      ).resolves.toBeDefined()
    })
  })
})
