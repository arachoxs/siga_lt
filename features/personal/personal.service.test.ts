import { describe, it, expect, vi } from 'vitest'
import { SupabaseClient } from '@supabase/supabase-js'
import { personalService } from './personal.service'

describe('personalService.obtenerEstadoUsuario', () => {
  it('retorna true cuando el usuario existe y está activo', async () => {
    const mockSingle = vi.fn().mockResolvedValue({
      data: { activo: true },
      error: null,
    })
    const mockEq = vi.fn().mockReturnValue({ single: mockSingle })
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
    const mockFrom = vi.fn().mockReturnValue({ select: mockSelect })

    const mockSupabase = { from: mockFrom } as unknown as SupabaseClient

    const result = await personalService.obtenerEstadoUsuario(mockSupabase, 'user-1')

    expect(result).toBe(true)
    expect(mockFrom).toHaveBeenCalledWith('usuario')
    expect(mockSelect).toHaveBeenCalledWith('activo')
    expect(mockEq).toHaveBeenCalledWith('id_usuario', 'user-1')
  })

  it('retorna false (fail-closed) si el usuario no está activo, no existe o falla la consulta', async () => {
    const mockSingleError = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'Row not found' },
    })
    const mockEq = vi.fn().mockReturnValue({ single: mockSingleError })
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
    const mockFrom = vi.fn().mockReturnValue({ select: mockSelect })

    const mockSupabase = { from: mockFrom } as unknown as SupabaseClient

    const result = await personalService.obtenerEstadoUsuario(mockSupabase, 'user-inexistente')

    expect(result).toBe(false)
  })
})
