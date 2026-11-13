import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setupActionTest } from '@/test/action-harness'
import {
  registerPersonalAction,
  desactivarPersonalAction,
  listPersonalAction,
} from './personal.actions'
import { PersonalColaborador } from './personal.schemas'

const SUPERADMIN_ID = 'a1b2c3d4-e5f6-4a1b-8c2d-3e4f5a6b7c8d'
const TARGET_USER_ID = 'b2c3d4e5-f6a7-4b2c-9d3e-4f5a6b7c8d9e'

const datosValidos = {
  tipo_documento: 'CC',
  numero_documento: '1000000001',
  nombre: 'Carlos',
  apellidos: 'Gómez',
  fecha_nacimiento: '1995-04-12',
  genero: 'MASCULINO',
  pais_origen: 'Colombia',
  ciudad_origen: 'Pereira',
  email: 'carlos.gomez@siga.edu.co',
  rol: 'EDUCADOR',
} as const

describe('registerPersonalAction', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000')
  })

  it('rechaza la vinculación cuando los datos requeridos son inválidos o incompletos', async () => {
    setupActionTest({ session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' } })

    const formData = new FormData()
    formData.append('email', 'correo-no-valido')
    formData.append('rol', 'ROL_NO_PERMITIDO')

    const result = await registerPersonalAction(formData)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors).toMatchObject({
        tipo_documento: expect.any(Array),
        numero_documento: expect.any(Array),
        nombre: expect.any(Array),
        apellidos: expect.any(Array),
        fecha_nacimiento: expect.any(Array),
        genero: expect.any(Array),
        pais_origen: expect.any(Array),
        email: expect.any(Array),
        rol: expect.any(Array),
      })
    }
  })

  it('rechaza la vinculación cuando el número de documento ya existe', async () => {
    setupActionTest({
      session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' },
      seed: { usuario: [{ numero_documento: datosValidos.numero_documento }] },
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'El número de documento ya se encuentra registrado.',
    })
  })

  it('rechaza la vinculación cuando el correo electrónico ya existe', async () => {
    setupActionTest({
      session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' },
      authUsers: [{ id: 'existente-1', email: datosValidos.email }],
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'El correo electrónico ya se encuentra registrado.',
    })
  })

  it('invita y registra al colaborador con su rol y perfil cuando los datos son válidos', async () => {
    const fake = setupActionTest({
      session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' },
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: true,
      data: { success: true },
    })

    const creado = fake.auth.allUsers().find((u) => u.email === datosValidos.email)
    expect(creado).toBeDefined()
    expect(creado?.app_metadata).toEqual({
      rol: 'EDUCADOR',
      activo: true,
      primer_ingreso: true,
    })

    expect(fake.db.usuario).toHaveLength(1)
    expect(fake.db.usuario[0]).toMatchObject({
      id_usuario: creado?.id,
      nombre_de_usuario: 'carlos.gomez',
      tipo_documento: 'CC',
      numero_documento: '1000000001',
      nombre: 'Carlos',
      apellidos: 'Gómez',
      fecha_nacimiento: '1995-04-12',
      genero: 'MASCULINO',
      pais_origen: 'Colombia',
      ciudad_origen: 'Pereira',
    })
  })

  it('revierte la cuenta en Auth si falla la asignación de rol en app_metadata', async () => {
    const fake = setupActionTest({
      session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' },
    })
    fake.failOnce('auth.admin.updateUserById', { message: 'Database error assigning role' })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'Error al asignar el rol del colaborador.',
    })
    expect(fake.auth.allUsers().find((u) => u.email === datosValidos.email)).toBeUndefined()
    expect(fake.db.usuario).toHaveLength(0)
  })

  it('revierte la cuenta en Auth si falla la inserción del perfil en usuario', async () => {
    const fake = setupActionTest({
      session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' },
    })
    fake.failOnce('usuario.insert', { message: 'Database constraint violation' })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'Error al registrar el perfil del colaborador en la base de datos.',
    })
    expect(fake.auth.allUsers().find((u) => u.email === datosValidos.email)).toBeUndefined()
  })

  it('propaga el error original de inserción incluso si la eliminación compensatoria en Auth falla', async () => {
    const fake = setupActionTest({
      session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' },
    })
    fake.failOnce('usuario.insert', { message: 'Database constraint violation' })
    fake.failOnce('auth.admin.deleteUser', { message: 'Auth service network drop during rollback' })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'Error al registrar el perfil del colaborador en la base de datos.',
    })
  })

  it('rechaza el registro cuando el usuario no está autenticado o no es SUPERADMINISTRADOR', async () => {
    setupActionTest({ session: null })
    expect(await registerPersonalAction(datosValidos)).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })

    setupActionTest({ session: { rol: 'EDUCADOR' } })
    expect(await registerPersonalAction(datosValidos)).toEqual({
      success: false,
      error: 'No tiene permisos para registrar personal interno.',
    })
  })
})

describe('desactivarPersonalAction', () => {
  it('impide que un superadministrador desactive su propia cuenta de usuario', async () => {
    setupActionTest({ session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' } })

    const result = await desactivarPersonalAction({ idUsuario: SUPERADMIN_ID })

    expect(result).toEqual({
      success: false,
      error: 'No puedes desactivar tu propia cuenta de usuario.',
    })
  })

  it('desactiva la cuenta en Auth y registra el evento en auditoría para otro usuario', async () => {
    const fake = setupActionTest({
      session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' },
      authUsers: [{ id: TARGET_USER_ID, rol: 'EDUCADOR', activo: true }],
    })

    const result = await desactivarPersonalAction({ idUsuario: TARGET_USER_ID })

    expect(result).toEqual({
      success: true,
      data: { success: true },
    })
    expect(fake.auth.findUser(TARGET_USER_ID)?.app_metadata.activo).toBe(false)
    expect(fake.db.registro_auditoria).toContainEqual(
      expect.objectContaining({
        tabla_afectada: 'usuario',
        operacion: 'UPDATE',
        id_registro: TARGET_USER_ID,
        datos_previos: { activo: true },
        datos_nuevos: { activo: false },
        id_autor: SUPERADMIN_ID,
      })
    )
  })

  it('valida la entrada y rechaza identificadores con formato no válido', async () => {
    setupActionTest({ session: { id: SUPERADMIN_ID, rol: 'SUPERADMINISTRADOR' } })

    const result = await desactivarPersonalAction({ idUsuario: 'no-es-un-uuid' })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors?.idUsuario).toBeDefined()
    }
  })

  it('rechaza la operación cuando no está autenticado o no es SUPERADMINISTRADOR', async () => {
    setupActionTest({ session: null })
    expect(await desactivarPersonalAction({ idUsuario: TARGET_USER_ID })).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })

    setupActionTest({ session: { rol: 'EDUCADOR' } })
    expect(await desactivarPersonalAction({ idUsuario: TARGET_USER_ID })).toEqual({
      success: false,
      error: 'No tiene permisos para desactivar personal interno.',
    })
  })
})

describe('listPersonalAction', () => {
  it('rechaza la consulta si el usuario no tiene rol de superadministrador', async () => {
    setupActionTest({ session: { rol: 'EDUCADOR' } })

    const result = await listPersonalAction({})

    expect(result).toEqual({
      success: false,
      error: 'No tiene permisos para consultar el personal interno.',
    })
  })

  it('retorna la lista de colaboradores y metadatos de paginación por defecto', async () => {
    const colaboradoresMock: PersonalColaborador[] = [
      {
        id_usuario: '11111111-1111-4111-8111-111111111111',
        nombre_de_usuario: 'ana.perez',
        nombre: 'Ana María',
        apellidos: 'Pérez Gómez',
        tipo_documento: 'CC',
        numero_documento: '1088000001',
        email: 'ana.perez@lucytejada.edu.co',
        rol: 'ADMINISTRATIVO',
        activo: true,
      },
      {
        id_usuario: '22222222-2222-4222-8222-222222222222',
        nombre_de_usuario: 'carlos.mendoza',
        nombre: 'Carlos',
        apellidos: 'Mendoza Ríos',
        tipo_documento: 'CC',
        numero_documento: '1088000002',
        email: 'carlos.mendoza@lucytejada.edu.co',
        rol: 'EDUCADOR',
        activo: false,
      },
    ]

    setupActionTest({
      session: { rol: 'SUPERADMINISTRADOR' },
      seed: { vista_personal: colaboradoresMock },
    })

    const result = await listPersonalAction({})

    expect(result).toEqual({
      success: true,
      data: {
        items: colaboradoresMock,
        total: 2,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      },
    })
  })

  it('retorna el bloque de colaboradores y cálculo de paginación según la página y límite solicitados', async () => {
    const colaboradoresMock: PersonalColaborador[] = Array.from({ length: 15 }, (_, i) => ({
      id_usuario: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
      nombre_de_usuario: `colaborador${i + 1}`,
      nombre: `Colaborador ${i + 1}`,
      apellidos: `Apellido ${i + 1}`,
      tipo_documento: 'CC',
      numero_documento: `10880000${String(i + 1).padStart(2, '0')}`,
      email: `colaborador${i + 1}@lucytejada.edu.co`,
      rol: i % 2 === 0 ? 'EDUCADOR' : 'ADMINISTRATIVO',
      activo: true,
    }))

    setupActionTest({
      session: { rol: 'SUPERADMINISTRADOR' },
      seed: { vista_personal: colaboradoresMock },
    })

    const result = await listPersonalAction({ pagina: 2, limite: 10 })

    expect(result).toEqual({
      success: true,
      data: {
        items: colaboradoresMock.slice(10, 15),
        total: 15,
        pagina: 2,
        limite: 10,
        totalPaginas: 2,
      },
    })
  })

  it('retorna lista vacía y total 0 cuando no existen colaboradores registrados', async () => {
    setupActionTest({ session: { rol: 'SUPERADMINISTRADOR' } })

    const result = await listPersonalAction({})

    expect(result).toEqual({
      success: true,
      data: {
        items: [],
        total: 0,
        pagina: 1,
        limite: 10,
        totalPaginas: 0,
      },
    })
  })
})
