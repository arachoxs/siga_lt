import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Users } from '@phosphor-icons/react'
import { PanelOverview } from './panel-overview'

describe('PanelOverview', () => {
  it('muestra la tarjeta de módulo completamente clickeable con imagen en medio y sin botón Abrir', () => {
    render(
      <PanelOverview
        nombre="Super Administrador"
        modules={[
          {
            title: 'Personal',
            href: '/panel/personal',
            icon: Users,
            imageSrc: '/images/panel-personal.jpg',
            imageAlt: 'Equipo de colaboradores trabajando juntos',
          },
        ]}
      />
    )

    expect(screen.getByText('Personal')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /equipo de colaboradores trabajando juntos/i })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /personal/i })).toHaveAttribute(
      'href',
      '/panel/personal'
    )
    expect(screen.queryByRole('button', { name: /abrir/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /abrir/i })).not.toBeInTheDocument()
  })
})
