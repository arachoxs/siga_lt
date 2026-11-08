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
    email: 'carlos.gomez@siga.edu.co',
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

    const sinPropiedadCiudad = { ...perfilValido }
    delete (sinPropiedadCiudad as Record<string, unknown>).ciudad_origen
    const extranjeroSinPropiedad = perfilBaseSchema.safeParse({
      ...sinPropiedadCiudad,
      tipo_documento: 'PASAPORTE',
      pais_origen: 'Francia',
    })
    expect(extranjeroSinPropiedad.success).toBe(true)
  })

  it('rechaza numero_documento menor a 5 caracteres, mayor a 15 caracteres o con caracteres no permitidos', () => {
    const vacio = perfilBaseSchema.safeParse({
      ...perfilValido,
      numero_documento: '',
    })
    expect(vacio.success).toBe(false)
    if (!vacio.success) {
      expect(vacio.error.flatten().fieldErrors.numero_documento).toBeDefined()
    }

    const muyCorto = perfilBaseSchema.safeParse({
      ...perfilValido,
      numero_documento: '1234',
    })
    expect(muyCorto.success).toBe(false)
    if (!muyCorto.success) {
      expect(muyCorto.error.flatten().fieldErrors.numero_documento).toBeDefined()
    }

    const muyLargo = perfilBaseSchema.safeParse({
      ...perfilValido,
      numero_documento: '1234567890123456',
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
    const nombreVacio = perfilBaseSchema.safeParse({
      ...perfilValido,
      nombre: '   ',
    })
    expect(nombreVacio.success).toBe(false)
    if (!nombreVacio.success) {
      expect(nombreVacio.error.flatten().fieldErrors.nombre).toBeDefined()
    }

    const nombreLargo = perfilBaseSchema.safeParse({
      ...perfilValido,
      nombre: 'A'.repeat(101),
    })
    expect(nombreLargo.success).toBe(false)
    if (!nombreLargo.success) {
      expect(nombreLargo.error.flatten().fieldErrors.nombre).toBeDefined()
    }

    const apellidosVacios = perfilBaseSchema.safeParse({
      ...perfilValido,
      apellidos: '',
    })
    expect(apellidosVacios.success).toBe(false)
    if (!apellidosVacios.success) {
      expect(apellidosVacios.error.flatten().fieldErrors.apellidos).toBeDefined()
    }

    const apellidosLargos = perfilBaseSchema.safeParse({
      ...perfilValido,
      apellidos: 'B'.repeat(101),
    })
    expect(apellidosLargos.success).toBe(false)
    if (!apellidosLargos.success) {
      expect(apellidosLargos.error.flatten().fieldErrors.apellidos).toBeDefined()
    }
  })

  it('rechaza fecha_nacimiento con formato no AAAA-MM-DD o con fecha futura', () => {
    const formatoInvalido = perfilBaseSchema.safeParse({
      ...perfilValido,
      fecha_nacimiento: '12/04/1995',
    })
    expect(formatoInvalido.success).toBe(false)
    if (!formatoInvalido.success) {
      expect(formatoInvalido.error.flatten().fieldErrors.fecha_nacimiento).toBeDefined()
    }

    const fechaInexistente = perfilBaseSchema.safeParse({
      ...perfilValido,
      fecha_nacimiento: '1995-02-31',
    })
    expect(fechaInexistente.success).toBe(false)
    if (!fechaInexistente.success) {
      expect(fechaInexistente.error.flatten().fieldErrors.fecha_nacimiento).toBeDefined()
    }

    const fechaFutura = perfilBaseSchema.safeParse({
      ...perfilValido,
      fecha_nacimiento: '2099-01-01',
    })
    expect(fechaFutura.success).toBe(false)
    if (!fechaFutura.success) {
      expect(fechaFutura.error.flatten().fieldErrors.fecha_nacimiento).toBeDefined()
    }
  })

  it('rechaza correo electrónico vacío, con formato no válido o mayor a 255 caracteres', () => {
    // Vacío
    const vacio = perfilBaseSchema.safeParse({
      ...perfilValido,
      email: '',
    })
    expect(vacio.success).toBe(false)
    if (!vacio.success) {
      expect(vacio.error.flatten().fieldErrors.email).toBeDefined()
    }

    // Formato inválido
    const formatoInvalido = perfilBaseSchema.safeParse({
      ...perfilValido,
      email: 'correo-invalido-sin-arroba',
    })
    expect(formatoInvalido.success).toBe(false)
    if (!formatoInvalido.success) {
      expect(formatoInvalido.error.flatten().fieldErrors.email).toBeDefined()
    }

    // Excede 255 caracteres
    const muyLargo = perfilBaseSchema.safeParse({
      ...perfilValido,
      email: `${'a'.repeat(250)}@siga.edu.co`,
    })
    expect(muyLargo.success).toBe(false)
    if (!muyLargo.success) {
      expect(muyLargo.error.flatten().fieldErrors.email).toBeDefined()
    }
  })
})
