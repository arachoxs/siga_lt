import { describe, it, expect } from 'vitest'
import { createFakeSupabase } from './supabase-fake'

describe('createFakeSupabase', () => {
  it('soporta seed parcial tipado contra Database, filtrado .eq() y .maybeSingle()', async () => {
    const fake = createFakeSupabase({
      seed: {
        usuario: [{ numero_documento: '1000000001', nombre: 'Carlos' }],
      },
    })

    const encontrado = await fake.client
      .from('usuario')
      .select('numero_documento, nombre')
      .eq('numero_documento', '1000000001')
      .maybeSingle()

    expect(encontrado.error).toBeNull()
    expect(encontrado.data).toEqual({
      numero_documento: '1000000001',
      nombre: 'Carlos',
    })

    const noEncontrado = await fake.client
      .from('usuario')
      .select('numero_documento')
      .eq('numero_documento', '9999999999')
      .maybeSingle()

    expect(noEncontrado).toEqual({ data: null, error: null })
  })

  it('ordena realmente con .order(), pagina con .range() y calcula count exacto', async () => {
    const fake = createFakeSupabase({
      seed: {
        registro_auditoria: [
          { id_auditoria: 1, fecha_creacion: '2026-01-01T10:00:00Z' },
          { id_auditoria: 2, fecha_creacion: '2026-01-03T10:00:00Z' },
          { id_auditoria: 3, fecha_creacion: '2026-01-02T10:00:00Z' },
        ],
      },
    })

    const { data, count, error } = await fake.client
      .from('registro_auditoria')
      .select('*', { count: 'exact' })
      .order('fecha_creacion', { ascending: false })
      .range(0, 1)

    expect(error).toBeNull()
    expect(count).toBe(3)
    expect(data?.map((r) => r.id_auditoria)).toEqual([2, 3])
  })

  it('persiste inserciones en memoria y soporta inyección de fallos con failOnce()', async () => {
    const fake = createFakeSupabase()
    fake.failOnce('usuario.insert', { message: 'Constraint violation' })

    const fallo = await fake.client.from('usuario').insert({
      id_usuario: 'u-1',
      nombre_de_usuario: 'ana',
      tipo_documento: 'CC',
      numero_documento: '12345',
      nombre: 'Ana',
      apellidos: 'Pérez',
      fecha_nacimiento: '1995-01-01',
      genero: 'FEMENINO',
      pais_origen: 'Colombia',
      ciudad_origen: 'Pereira',
    })
    expect(fallo.error).toEqual({ message: 'Constraint violation' })
    expect(fake.db.usuario).toHaveLength(0)

    const exito = await fake.client.from('usuario').insert({
      id_usuario: 'u-1',
      nombre_de_usuario: 'ana',
      tipo_documento: 'CC',
      numero_documento: '12345',
      nombre: 'Ana',
      apellidos: 'Pérez',
      fecha_nacimiento: '1995-01-01',
      genero: 'FEMENINO',
      pais_origen: 'Colombia',
      ciudad_origen: 'Pereira',
    })
    expect(exito.error).toBeNull()
    expect(fake.db.usuario).toHaveLength(1)
  })

  it('gestiona auth.admin (invite, updateUserById, deleteUser) y auth de sesión', async () => {
    const fake = createFakeSupabase({
      authUsers: [{ id: 'admin-1', email: 'admin@siga.edu.co', rol: 'SUPERADMINISTRADOR' }],
      sessionUserId: 'admin-1',
    })

    const session = await fake.client.auth.getUser()
    expect(session.data.user?.id).toBe('admin-1')

    const invited = await fake.client.auth.admin.inviteUserByEmail('nuevo@siga.edu.co')
    expect(invited.error).toBeNull()
    const newId = invited.data.user!.id

    await fake.client.auth.admin.updateUserById(newId, {
      app_metadata: { rol: 'EDUCADOR', activo: true, primer_ingreso: true },
    })
    expect(fake.auth.findUser(newId)?.app_metadata.rol).toBe('EDUCADOR')

    await fake.client.auth.admin.deleteUser(newId)
    expect(fake.auth.findUser(newId)).toBeUndefined()
    expect(fake.client.auth.admin.inviteUserByEmail).toHaveBeenCalledWith('nuevo@siga.edu.co')
  })

  it('rechaza verifyOtp cuando el token_hash no coincide con ningún usuario', async () => {
    const fake = createFakeSupabase({
      authUsers: [{ id: 'usr-1', otpToken: 'hash-valido' }],
    })

    const invalido = await fake.client.auth.verifyOtp({
      token_hash: 'hash-expirado',
      type: 'invite',
    })
    expect(invalido.error).toEqual({ message: 'Token has expired or is invalid' })
    expect(invalido.data.user).toBeNull()

    const valido = await fake.client.auth.verifyOtp({
      token_hash: 'hash-valido',
      type: 'invite',
    })
    expect(valido.error).toBeNull()
    expect(valido.data.user?.id).toBe('usr-1')
  })

  it('soporta insert().select().single() y update/delete con múltiples .eq() para PK compuestas', async () => {
    const fake = createFakeSupabase({
      seed: {
        asistencia: [
          { id_matricula: 1, id_clase: 10, asistio: false },
          { id_matricula: 1, id_clase: 20, asistio: false },
        ],
      },
    })

    const inserted = await fake.client
      .from('programa_academico')
      .insert({ nombre: 'Música', descripcion: 'Formación musical' })
      .select()
      .single()

    expect(inserted.error).toBeNull()
    expect(inserted.data).toEqual({ nombre: 'Música', descripcion: 'Formación musical' })

    await fake.client
      .from('asistencia')
      .update({ asistio: true })
      .eq('id_matricula', 1)
      .eq('id_clase', 10)

    expect(fake.db.asistencia[0].asistio).toBe(true)
    expect(fake.db.asistencia[1].asistio).toBe(false)

    await fake.client.from('asistencia').delete().eq('id_matricula', 1).eq('id_clase', 20)
    expect(fake.db.asistencia).toHaveLength(1)
  })
})
