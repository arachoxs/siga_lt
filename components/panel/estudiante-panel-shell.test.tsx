import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EstudiantePanelShell } from './estudiante-panel-shell'

vi.mock('@/features/auth/auth.actions', () => ({
  logoutAction: vi.fn(),
}))

function stubMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

describe('EstudiantePanelShell', () => {
  it('muestra únicamente los enlaces estudiantiles para rol ESTUDIANTE', () => {
    stubMatchMedia()

    render(
      <EstudiantePanelShell
        user={{ nombre: 'Sofía Estudiante', email: 'estudiante@siga.edu.co' }}
      >
        <div>Panel Estudiante</div>
      </EstudiantePanelShell>
    )

    expect(screen.getByRole('link', { name: /inicio/i })).toHaveAttribute('href', '/panel')
    expect(screen.queryByRole('link', { name: /personal/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /auditoría/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /programas/i })).not.toBeInTheDocument()
    expect(screen.getAllByText('Estudiante').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Panel Estudiante')).toBeInTheDocument()
  })
})
