import { describe, it, expect, vi, beforeEach } from 'vitest'
import { registerPersonalAction } from './personal.actions'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

describe('personal.actions (registerPersonalAction)', () => {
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
})
