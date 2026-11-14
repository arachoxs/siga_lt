import { describe, it, expect, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { setupActionTest, type SetupActionTestOptions } from '@/test/action-harness'
import { proxy } from './proxy'

const TEST_ORIGIN = 'http://localhost:3000'

function setupProxySession(
  session: SetupActionTestOptions['session'],
  cookies: Record<string, string> = {}
) {
  const fake = setupActionTest({ session })
  const cookieList = Object.entries(cookies).map(([name, value]) => ({ name, value, options: {} }))

  if (cookieList.length > 0) {
    vi.mocked(createServerClient).mockImplementationOnce((_url, _key, clientOptions) => {
      const setAll = clientOptions?.cookies?.setAll
      const originalGetUser = fake.client.auth.getUser.bind(fake.client.auth)
      return {
        ...fake.client,
        auth: {
          ...fake.client.auth,
          getUser: async () => {
            if (setAll) await setAll(cookieList, {})
            return originalGetUser()
          },
        },
      } as unknown as ReturnType<typeof createServerClient>
    })
  }

  return fake
}

describe('proxy (root orchestrator)', () => {
  it('extrae usuario y rol de updateSession y permite acceso retornando la respuesta de sesión', async () => {
    setupProxySession(
      { id: 'user-123', rol: 'SUPERADMINISTRADOR' },
      { 'test-cookie': 'test-value' }
    )

    const result = await proxy(new NextRequest(new URL('/', TEST_ORIGIN)))

    expect(result.status).toBe(200)
    expect(result.headers.get('x-middleware-rewrite')).toBeNull()
    expect(result.cookies.get('test-cookie')?.value).toBe('test-value')
  })

  it('aplica redirect preservando cookies y limpiando searchParams cuando el usuario no está autenticado', async () => {
    setupProxySession(null, { 'session-token': 'abc-123' })

    const result = await proxy(new NextRequest(new URL('/panel?filtro=activos', TEST_ORIGIN)))

    expect(result.status).toBe(307)
    expect(result.headers.get('location')).toBe(`${TEST_ORIGIN}/login`)
    expect(result.cookies.get('session-token')?.value).toBe('abc-123')
  })

  it('aplica rewrite preservando cookies cuando el usuario accede a su panel', async () => {
    setupProxySession(
      { id: 'admin-1', rol: 'SUPERADMINISTRADOR' },
      { 'session-token': 'admin-token' }
    )

    const result = await proxy(new NextRequest(new URL('/panel', TEST_ORIGIN)))

    expect(result.headers.get('x-middleware-rewrite')).toBe(`${TEST_ORIGIN}/panel-admin`)
    expect(result.cookies.get('session-token')?.value).toBe('admin-token')
  })

  it('invalida la sesión activa y revoca el acceso si el usuario en sesión tiene app_metadata.activo en false', async () => {
    const fake = setupProxySession(
      { id: 'admin-inactivo-id', rol: 'ADMINISTRATIVO', activo: false },
      { 'session-token': 'admin-inactivo' }
    )

    const result = await proxy(new NextRequest(new URL('/panel', TEST_ORIGIN)))

    expect(result.status).toBe(307)
    expect(result.headers.get('location')).toBe(`${TEST_ORIGIN}/login`)
    expect(result.cookies.get('session-token')?.value).toBe('admin-inactivo')

    const { data } = await fake.client.auth.getUser()
    expect(data.user).toBeNull()
  })

  it('redirige a /activar-cuenta cuando app_metadata.primer_ingreso es true', async () => {
    setupProxySession({
      id: 'usuario-invitado',
      rol: 'EDUCADOR',
      activo: true,
      primer_ingreso: true,
    })

    const result = await proxy(new NextRequest(new URL('/panel', TEST_ORIGIN)))

    expect(result.status).toBe(307)
    expect(result.headers.get('location')).toBe(`${TEST_ORIGIN}/activar-cuenta`)
  })
})
