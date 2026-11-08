import { describe, it, expect, vi } from 'vitest'
import { SupabaseClient } from '@supabase/supabase-js'
import { personalService } from './personal.service'

function mockSupabase(opciones: {
  activo?: boolean
  error?: { message: string } | null
} = {}) {
  const data = opciones.error ? null : { activo: opciones.activo ?? true }
  const error = opciones.error ?? null

  const mockSingle = vi.fn().mockResolvedValue({ data, error })
  const mockEq = vi.fn().mockReturnValue({ single: mockSingle })
  const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
  const mockFrom = vi.fn().mockReturnValue({ select: mockSelect })

  return {
    client: { from: mockFrom } as unknown as SupabaseClient,
    from: mockFrom,
    select: mockSelect,
    eq: mockEq,
  }
}

describe('personalService.obtenerEstadoUsuario', () => {
  it('retorna true cuando el usuario existe y está activo', async () => {
    const supabase = mockSupabase({ activo: true })

    const result = await personalService.obtenerEstadoUsuario(supabase.client, 'user-1')

    expect(result).toBe(true)
    expect(supabase.from).toHaveBeenCalledWith('usuario')
    expect(supabase.select).toHaveBeenCalledWith('activo')
    expect(supabase.eq).toHaveBeenCalledWith('id_usuario', 'user-1')
  })

  it('retorna false (fail-closed) si el usuario no está activo, no existe o falla la consulta', async () => {
    const supabase = mockSupabase({ error: { message: 'Row not found' } })

    const result = await personalService.obtenerEstadoUsuario(supabase.client, 'user-inexistente')

    expect(result).toBe(false)
  })
})
