import { describe, it, expect } from 'vitest'
import { createFakeSupabase } from '@/test/supabase-fake'
import { DomainError } from '@/lib/errors'
import { programasService } from './programas.service'

describe('programasService.createPrograma', () => {
  const programaBase = {
    nombre: 'Iniciación Musical',
    descripcion: 'Fundamentos de solfeo y percusión',
    edad_minima: 6,
    edad_maxima: 12,
    requisitos_adicionales: 'Ropa cómoda y cuaderno',
  }

  it('registra exitosamente un programa formativo completo y lo retorna con sus datos sanitizados', async () => {
    const fake = createFakeSupabase()

    const resultado = await programasService.createPrograma(fake.client, {
      ...programaBase,
      nombre: '  Iniciación Musical  ',
      descripcion: '  Fundamentos de solfeo y percusión  ',
      requisitos_adicionales: '  Ropa cómoda y cuaderno  ',
    })

    expect(resultado).toBeDefined()
    expect(resultado.id_programa).toBeDefined()
    expect(resultado.nombre).toBe('Iniciación Musical')

    expect(fake.db.programa_academico).toHaveLength(1)
    expect(fake.db.programa_academico[0]).toMatchObject({
      nombre: 'Iniciación Musical',
      descripcion: 'Fundamentos de solfeo y percusión',
      edad_minima: 6,
      edad_maxima: 12,
      requisitos_adicionales: 'Ropa cómoda y cuaderno',
    })
  })

  it('registra un programa con campos opcionales nulos o vacíos normalizándolos a null', async () => {
    const fake = createFakeSupabase()

    const resultado = await programasService.createPrograma(fake.client, {
      nombre: 'Teatro Comunitario',
      descripcion: 'Abierto a la comunidad',
      edad_minima: null,
      edad_maxima: null,
      requisitos_adicionales: '   ',
    })

    expect(resultado.id_programa).toBeDefined()
    expect(fake.db.programa_academico).toHaveLength(1)
    expect(fake.db.programa_academico[0]).toMatchObject({
      nombre: 'Teatro Comunitario',
      descripcion: 'Abierto a la comunidad',
      edad_minima: null,
      edad_maxima: null,
      requisitos_adicionales: null,
    })
  })

  it('rechaza con PROGRAMA_ALREADY_EXISTS si ya existe un programa con el mismo nombre normalizado', async () => {
    const fake = createFakeSupabase({
      seed: {
        programa_academico: [
          {
            id_programa: 1,
            nombre: 'Iniciación Musical',
            descripcion: 'Programa original',
            edad_minima: 6,
            edad_maxima: 12,
            requisitos_adicionales: null,
          },
        ],
      },
    })

    const promesa = programasService.createPrograma(fake.client, {
      ...programaBase,
      nombre: '   INICIACION   A  LA MUSICA   ', // colisión insensible a mayúsculas, tildes y espacios
    })

    await expect(promesa).rejects.toThrow(DomainError)
    await expect(promesa).rejects.toMatchObject({
      code: 'PROGRAMA_ALREADY_EXISTS',
      message: 'Ya existe un programa académico con este nombre.',
    })

    // Garantiza que no se insertó un nuevo registro
    expect(fake.db.programa_academico).toHaveLength(1)
  })

  it('no confunde la letra ñ con n y permite registrar programas como Diseño Gráfico vs Diseno Grafico', async () => {
    const fake = createFakeSupabase({
      seed: {
        programa_academico: [
          {
            id_programa: 1,
            nombre: 'Diseño Gráfico',
            descripcion: 'Con letra enye',
            edad_minima: null,
            edad_maxima: null,
            requisitos_adicionales: null,
          },
        ],
      },
    })

    const resultado = await programasService.createPrograma(fake.client, {
      nombre: 'Diseno Grafico',
      descripcion: 'Sin letra enye',
      edad_minima: null,
      edad_maxima: null,
      requisitos_adicionales: null,
    })

    expect(resultado.id_programa).toBeDefined()
    expect(fake.db.programa_academico).toHaveLength(2)
  })

  it('atrapa la violación de unicidad de PostgreSQL y la traduce a PROGRAMA_ALREADY_EXISTS', async () => {
    const fake = createFakeSupabase()
    fake.failOnce('programa_academico.insert', {
      message: 'duplicate key value violates unique constraint "uq_programa_academico_nombre"',
    })

    const promesa = programasService.createPrograma(fake.client, programaBase)

    await expect(promesa).rejects.toThrow(DomainError)
    await expect(promesa).rejects.toMatchObject({
      code: 'PROGRAMA_ALREADY_EXISTS',
      message: 'Ya existe un programa académico con este nombre.',
    })
  })

  it('atrapa la violación de check constraint de PostgreSQL y la traduce a INVALID_PROGRAMA_DATA', async () => {
    const fake = createFakeSupabase()
    fake.failOnce('programa_academico.insert', {
      message: 'new row for relation "programa_academico" violates check constraint "chk_programa_academico_edades"',
    })

    const promesa = programasService.createPrograma(fake.client, programaBase)

    await expect(promesa).rejects.toThrow(DomainError)
    await expect(promesa).rejects.toMatchObject({
      code: 'INVALID_PROGRAMA_DATA',
    })
  })

  it('lanza DomainError con DATABASE_ERROR ante un fallo inesperado de la base de datos', async () => {
    const fake = createFakeSupabase()
    fake.failOnce('programa_academico.insert', {
      message: 'Connection terminated unexpectedly',
    })

    const promesa = programasService.createPrograma(fake.client, programaBase)

    await expect(promesa).rejects.toThrow(DomainError)
    await expect(promesa).rejects.toMatchObject({
      code: 'DATABASE_ERROR',
    })
  })
})
