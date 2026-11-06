import { describe, it, expect } from 'vitest'
import { perfilBaseSchema } from './usuario.schemas'

describe('usuario.schemas (perfilBaseSchema)', () => {
  const perfilValido = {
    tipo_documento: 'CC',
    numero_documento: '1000000001',
    nombre: 'Carlos',
    apellidos: 'Gómez',
    fecha_nacimiento: '1995-04-12',
    genero: 'MASCULINO',
    pais_origen: 'Colombia',
    ciudad_origen: 'Pereira',
  }

  it('valida un perfil de usuario con datos correctos', () => {
    const result = perfilBaseSchema.safeParse(perfilValido)
    expect(result.success).toBe(true)
  })

  it('rechaza tipo_documento no perteneciente al enum permitido', () => {
    const result = perfilBaseSchema.safeParse({
      ...perfilValido,
      tipo_documento: 'DOCUMENTO_INVALIDO',
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.tipo_documento).toBeDefined()
    }
  })

  it('rechaza genero no perteneciente al enum permitido', () => {
    const result = perfilBaseSchema.safeParse({
      ...perfilValido,
      genero: 'GENERO_NO_VALIDO',
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.genero).toBeDefined()
    }
  })

  it('rechaza pais_origen que no existe en el catálogo de países', () => {
    const result = perfilBaseSchema.safeParse({
      ...perfilValido,
      pais_origen: 'PaisInventado999',
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.pais_origen).toBeDefined()
    }
  })

  it('exige ciudad_origen válida de Colombia cuando pais_origen es Colombia', () => {
    const sinCiudad = perfilBaseSchema.safeParse({
      ...perfilValido,
      ciudad_origen: '',
    })
    expect(sinCiudad.success).toBe(false)
    if (!sinCiudad.success) {
      expect(sinCiudad.error.flatten().fieldErrors.ciudad_origen).toBeDefined()
    }

    const ciudadInvalida = perfilBaseSchema.safeParse({
      ...perfilValido,
      ciudad_origen: 'CiudadQueNoExisteEnColombia',
    })
    expect(ciudadInvalida.success).toBe(false)
    if (!ciudadInvalida.success) {
      expect(ciudadInvalida.error.flatten().fieldErrors.ciudad_origen).toBeDefined()
    }
  })

  it('permite ciudad_origen ausente o nula cuando pais_origen es extranjero', () => {
    const extranjeroConNull = perfilBaseSchema.safeParse({
      ...perfilValido,
      tipo_documento: 'CE',
      pais_origen: 'España',
      ciudad_origen: null,
    })
    expect(extranjeroConNull.success).toBe(true)

    const { ciudad_origen, ...sinPropiedadCiudad } = perfilValido
    const extranjeroSinPropiedad = perfilBaseSchema.safeParse({
      ...sinPropiedadCiudad,
      tipo_documento: 'PASAPORTE',
      pais_origen: 'Francia',
    })
    expect(extranjeroSinPropiedad.success).toBe(true)
  })

  it('rechaza numero_documento vacío, mayor a 30 caracteres o con caracteres no permitidos', () => {
    const vacio = perfilBaseSchema.safeParse({
      ...perfilValido,
      numero_documento: '',
    })
    expect(vacio.success).toBe(false)
    if (!vacio.success) {
      expect(vacio.error.flatten().fieldErrors.numero_documento).toBeDefined()
    }

    const muyLargo = perfilBaseSchema.safeParse({
      ...perfilValido,
      numero_documento: '1234567890123456789012345678901',
    })
    expect(muyLargo.success).toBe(false)
    if (!muyLargo.success) {
      expect(muyLargo.error.flatten().fieldErrors.numero_documento).toBeDefined()
    }

    const conSimbolos = perfilBaseSchema.safeParse({
      ...perfilValido,
      numero_documento: '1000<script>',
    })
    expect(conSimbolos.success).toBe(false)
    if (!conSimbolos.success) {
      expect(conSimbolos.error.flatten().fieldErrors.numero_documento).toBeDefined()
    }
  })

  it('rechaza nombre o apellidos vacíos o mayores a 100 caracteres', () => {
    // Nombre vacío
    const nombreVacio = perfilBaseSchema.safeParse({
      ...perfilValido,
      nombre: '   ',
    })
    expect(nombreVacio.success).toBe(false)
    if (!nombreVacio.success) {
      expect(nombreVacio.error.flatten().fieldErrors.nombre).toBeDefined()
    }

    // Nombre mayor a 100 caracteres (VARCHAR(100))
    const nombreLargo = perfilBaseSchema.safeParse({
      ...perfilValido,
      nombre: 'A'.repeat(101),
    })
    expect(nombreLargo.success).toBe(false)
    if (!nombreLargo.success) {
      expect(nombreLargo.error.flatten().fieldErrors.nombre).toBeDefined()
    }

    // Apellidos vacíos
    const apellidosVacios = perfilBaseSchema.safeParse({
      ...perfilValido,
      apellidos: '',
    })
    expect(apellidosVacios.success).toBe(false)
    if (!apellidosVacios.success) {
      expect(apellidosVacios.error.flatten().fieldErrors.apellidos).toBeDefined()
    }

    // Apellidos mayores a 100 caracteres (VARCHAR(100))
    const apellidosLargos = perfilBaseSchema.safeParse({
      ...perfilValido,
      apellidos: 'B'.repeat(101),
    })
    expect(apellidosLargos.success).toBe(false)
    if (!apellidosLargos.success) {
      expect(apellidosLargos.error.flatten().fieldErrors.apellidos).toBeDefined()
    }
  })
})
