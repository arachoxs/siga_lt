import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AdminPanelShell } from './admin-panel-shell'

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

describe('AdminPanelShell', () => {
  it('muestra los enlaces de Superadministrador (incluyendo Personal y Auditoría) para rol SUPERADMINISTRADOR', () => {
    stubMatchMedia()

    render(
      <AdminPanelShell
        role="SUPERADMINISTRADOR"
        user={{ nombre: 'Super Administrador', email: 'superadmin@siga.edu.co' }}
      >
        <div>Contenido</div>
      </AdminPanelShell>
    )

    expect(screen.getByRole('link', { name: /panel principal/i })).toHaveAttribute('href', '/panel')
    expect(screen.getByRole('link', { name: /personal/i })).toHaveAttribute('href', '/panel/personal')
    expect(screen.getByRole('link', { name: /auditoría/i })).toHaveAttribute('href', '/panel/auditoria')
    expect(screen.getByRole('link', { name: /programas/i })).toHaveAttribute('href', '/panel/programas')
    expect(screen.getByRole('link', { name: /grupos/i })).toHaveAttribute('href', '/panel/grupos')
    expect(screen.getByRole('link', { name: /estudiantes/i })).toHaveAttribute('href', '/panel/estudiantes')
    expect(screen.getByRole('link', { name: /analítica/i })).toHaveAttribute('href', '/panel/dashboards')
    expect(screen.getByRole('link', { name: /seguridad/i })).toHaveAttribute('href', '/panel/seguridad')
    expect(screen.getByText('Contenido')).toBeInTheDocument()
  })

  it('oculta Personal y Auditoría y muestra enlaces administrativos para rol ADMINISTRATIVO', () => {
    stubMatchMedia()

    render(
      <AdminPanelShell
        role="ADMINISTRATIVO"
        user={{ nombre: 'Laura Martínez', email: 'admin@siga.edu.co' }}
      >
        <div>Contenido Admin</div>
      </AdminPanelShell>
    )

    expect(screen.getByRole('link', { name: /panel principal/i })).toHaveAttribute('href', '/panel')
    expect(screen.getByRole('link', { name: /programas/i })).toHaveAttribute('href', '/panel/programas')
    expect(screen.getByRole('link', { name: /grupos/i })).toHaveAttribute('href', '/panel/grupos')
    expect(screen.getByRole('link', { name: /estudiantes/i })).toHaveAttribute('href', '/panel/estudiantes')
    expect(screen.getByRole('link', { name: /analítica/i })).toHaveAttribute('href', '/panel/dashboards')
    expect(screen.getByRole('link', { name: /seguridad/i })).toHaveAttribute('href', '/panel/seguridad')
    expect(screen.queryByRole('link', { name: /personal/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /auditoría/i })).not.toBeInTheDocument()
  })
})
