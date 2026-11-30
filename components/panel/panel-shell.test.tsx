import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { House } from '@phosphor-icons/react'
import { logoutAction } from '@/features/auth/auth.actions'
import { PanelShell } from './panel-shell'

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

describe('PanelShell', () => {
  it('muestra los datos del usuario en sesión, insignia de rol y botón de Cerrar sesión', async () => {
    stubMatchMedia()

    render(
      <PanelShell
        navItems={[{ label: 'Panel principal', href: '/panel', icon: House }]}
        user={{
          nombre: 'Sofía Martínez',
          email: 'sofia@siga.edu.co',
          roleLabel: 'Estudiante',
        }}
      >
        <div>Contenido</div>
      </PanelShell>
    )

    expect(screen.getByRole('link', { name: /siga-lt/i })).toHaveAttribute('href', '/')
    expect(screen.getByText('Sofía Martínez')).toBeInTheDocument()
    expect(screen.getByText('sofia@siga.edu.co')).toBeInTheDocument()
    expect(screen.getAllByText('Estudiante').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByRole('link', { name: /volver/i })).not.toBeInTheDocument()

    const botonCerrarSesion = screen.getByRole('button', { name: /cerrar sesión/i })
    expect(botonCerrarSesion).toBeInTheDocument()

    fireEvent.click(botonCerrarSesion)

    await waitFor(() => {
      expect(logoutAction).toHaveBeenCalledTimes(1)
    })
  })

  it('muestra el botón Volver hacia /panel cuando se navega dentro de un submenú', () => {
    stubMatchMedia()

    render(
      <PanelShell
        currentPath="/panel/personal"
        navItems={[{ label: 'Panel principal', href: '/panel', icon: House }]}
        user={{
          nombre: 'Super Administrador',
          email: 'superadmin@siga.edu.co',
          roleLabel: 'Superadministrador',
        }}
      >
        <div>Submenú</div>
      </PanelShell>
    )

    expect(screen.getByRole('link', { name: /volver/i })).toHaveAttribute('href', '/panel')
  })
})
