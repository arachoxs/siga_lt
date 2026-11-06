import { describe, it, expect, vi, beforeEach } from 'vitest'
import { registerPersonalAction } from './personal.actions'
import * as serverClient from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

describe('personal.actions (registerPersonalAction)', () => {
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
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rechaza la vinculación cuando los datos requeridos son inválidos o incompletos', async () => {
    const formData = new FormData()
    formData.append('email', 'correo-no-valido')
    formData.append('rol', 'ROL_NO_PERMITIDO')

    const result = await registerPersonalAction(formData)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors).toBeDefined()
      expect(result.fieldErrors?.tipo_documento).toBeDefined()
      expect(result.fieldErrors?.numero_documento).toBeDefined()
      expect(result.fieldErrors?.nombre).toBeDefined()
      expect(result.fieldErrors?.apellidos).toBeDefined()
      expect(result.fieldErrors?.fecha_nacimiento).toBeDefined()
      expect(result.fieldErrors?.genero).toBeDefined()
      expect(result.fieldErrors?.pais_origen).toBeDefined()
      expect(result.fieldErrors?.email).toBeDefined()
      expect(result.fieldErrors?.rol).toBeDefined()
    }
  })

  it('rechaza la vinculación cuando el número de documento ya existe', async () => {
    // Simula que la consulta a la tabla 'usuario' encuentra un registro con ese mismo número de documento
    const mockMaybeSingle = vi.fn().mockResolvedValue({
      data: { numero_documento: '1000000001' },
      error: null,
    })
    const mockEq = vi.fn().mockReturnValue({ maybeSingle: mockMaybeSingle })
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
    const mockFrom = vi.fn().mockReturnValue({ select: mockSelect })

    vi.mocked(serverClient.createClient).mockResolvedValue({
      from: mockFrom,
    } as unknown as Awaited<ReturnType<typeof serverClient.createClient>>)

    const result = await registerPersonalAction(datosValidos)

    expect(mockFrom).toHaveBeenCalledWith('usuario')
    expect(mockEq).toHaveBeenCalledWith('numero_documento', '1000000001')
    expect(result).toEqual({
      success: false,
      error: 'El número de documento ya se encuentra registrado.',
    })
  })
})
