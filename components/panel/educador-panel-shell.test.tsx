import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EducadorPanelShell } from './educador-panel-shell'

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

describe('EducadorPanelShell', () => {
  it('muestra únicamente los enlaces docentes para rol EDUCADOR', () => {
    stubMatchMedia()

    render(
      <EducadorPanelShell
        user={{ nombre: 'Carlos Docente', email: 'educador@siga.edu.co' }}
      >
        <div>Panel Docente</div>
      </EducadorPanelShell>
    )

    expect(screen.getByRole('link', { name: /panel principal/i })).toHaveAttribute('href', '/panel')
    expect(screen.getByRole('link', { name: /mis grupos/i })).toHaveAttribute('href', '/panel/mis-grupos')
    expect(screen.getByRole('link', { name: /asistencia/i })).toHaveAttribute('href', '/panel/asistencia')
    expect(screen.getByRole('link', { name: /evaluaciones/i })).toHaveAttribute('href', '/panel/evaluaciones')
    expect(screen.getByRole('link', { name: /seguridad/i })).toHaveAttribute('href', '/panel/seguridad')
    expect(screen.queryByRole('link', { name: /personal/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /auditoría/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /programas/i })).not.toBeInTheDocument()
    expect(screen.getAllByText('Educador').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Panel Docente')).toBeInTheDocument()
  })
})
