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
const ADMIN_1 = '55555555-5555-4555-8555-555555555555'
const SUPERADMIN_1 = '66666666-6666-4666-8666-666666666666'

describe('Esquema SQL, Vistas, Triggers, RPC y RLS (PGlite)', () => {
  let pg: PGlite

  beforeAll(async () => {
    pg = await createMigratedTestDb()
  })

  afterAll(async () => {
    await pg?.close()
  })

  describe('1. Restricciones de integridad del esquema', () => {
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
  })

  describe('2. Vistas, Triggers de Auditoría y RPC', () => {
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

  describe('3. Políticas RLS y blindaje de columnas por rol', () => {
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
})
