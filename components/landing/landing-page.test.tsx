import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LandingPage } from './landing-page'

vi.mock('@/features/auth/auth.actions', () => ({
  logoutAction: vi.fn(),
}))

describe('LandingPage', () => {
  it('muestra los 7 programas culturales oficiales, el enlace del logo a / y un único botón Iniciar sesión para visitantes', () => {
    render(<LandingPage user={null} />)

    expect(screen.getByRole('link', { name: /siga-lt/i })).toHaveAttribute('href', '/')

    const botonesLogin = screen.getAllByRole('link', { name: /iniciar sesión/i })
    expect(botonesLogin).toHaveLength(1)
    expect(botonesLogin[0]).toHaveAttribute('href', '/login')

    expect(screen.getByRole('link', { name: /inscribirme en línea/i })).toHaveAttribute(
      'href',
      '/matricula'
    )
    expect(screen.getByRole('link', { name: /tratamiento de datos/i })).toHaveAttribute(
      'href',
      '/privacidad'
    )

    expect(screen.queryByRole('link', { name: /ver programas/i })).not.toBeInTheDocument()
    expect(screen.queryByText(/formación gratuita/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/cupos en tiempo real/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/protección de datos/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/oferta cultural/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/artes plásticas/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/artes escénicas/i)).not.toBeInTheDocument()

    const programasEsperados = [
      'Laboratorio de Artes Visuales',
      'Danza',
      'Teatro',
      'Cuerdas Pulsadas',
      'Cuerdas Sinfónicas',
      'Banda Músico Marcial',
      'Coros',
    ]

    for (const nombre of programasEsperados) {
      expect(screen.getByRole('heading', { name: nombre })).toBeInTheDocument()
    }

    expect(screen.getAllByText(/cupos disponibles/i).length).toBeGreaterThanOrEqual(7)
    expect(screen.getAllByRole('img').length).toBeGreaterThanOrEqual(8)
  })

  it('muestra un único Ir al panel y Cerrar sesión en la barra superior cuando existe sesión activa', () => {
    render(
      <LandingPage
        user={{ nombre: 'Laura Martínez', roleLabel: 'Administrativo' }}
      />
    )

    expect(screen.queryByRole('link', { name: /iniciar sesión/i })).not.toBeInTheDocument()
    const enlacesPanel = screen.getAllByRole('link', { name: /ir al panel/i })
    expect(enlacesPanel).toHaveLength(1)
    expect(enlacesPanel[0]).toHaveAttribute('href', '/panel')
    expect(screen.getByRole('button', { name: /cerrar sesión/i })).toBeInTheDocument()
    expect(screen.getByText('Administrativo')).toBeInTheDocument()
  })
})
