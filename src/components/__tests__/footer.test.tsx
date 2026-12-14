import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/image', () => ({
  default: ({
    alt,
    src,
    className,
  }: {
    alt: string
    src: string
    className?: string
  }) => (
    <img
      alt={alt}
      src={typeof src === 'string' ? src : ''}
      className={className}
    />
  ),
}))
vi.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: vi.fn(), inView: true }),
}))
vi.mock('../newsletter/newsletter-form', () => ({ default: () => null }))

import Footer from '../footer'

describe('footer navigation', () => {
  it('consolidates service navigation and retains essential links', () => {
    const { container } = render(<Footer initialYear={2026} />)

    const offerHeading = screen.getByRole('heading', {
      level: 2,
      name: 'Angebot',
    })
    const offerColumn = offerHeading.parentElement
    expect(offerColumn).not.toBeNull()
    expect(
      within(offerColumn as HTMLElement)
        .getAllByRole('link')
        .map((link) => [link.textContent?.trim(), link.getAttribute('href')])
    ).toEqual([
      ['Chatbots', '/angebot/chatbots'],
      ['Softwareentwicklung', '/angebot/development'],
      ['Alle Seiten', '/seitenuebersicht'],
      ['Apptiva Klar Dokumentation', 'https://klar.apptiva.ch'],
    ])

    expect(screen.queryByRole('heading', { name: 'Fokusthemen' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'KI-Chatbot' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'KI & Apps' })).toBeNull()
    expect(
      container.querySelector('a[href="/angebot/development/schnittstellen"]')
    ).toBeNull()
    expect(screen.getByRole('heading', { name: 'Apptiva' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Rechtliches' })).toBeTruthy()
    expect(container.querySelector('a[href="/kontakt"]')).not.toBeNull()
    expect(container.querySelector('a[href="/impressum"]')).not.toBeNull()

    const klarLink = screen.getByRole('link', {
      name: 'Apptiva Klar Dokumentation',
    })
    expect(klarLink.getAttribute('target')).toBe('_blank')
    expect(klarLink.getAttribute('rel')).toBe('noopener noreferrer')
  })
})

describe('Footer', () => {
  it('shows employee ownership apart from contact information and retains company details', () => {
    render(<Footer initialYear={2026} />)

    const footer = within(document.querySelector('footer')!)
    const ownership = footer.getAllByText('100 % in Mitarbeiterhand')
    expect(ownership).toHaveLength(1)
    expect(ownership[0].closest('address')).toBeNull()

    const address = document.querySelector('footer address')
    expect(address).toHaveTextContent('Apptiva AG')
    expect(address).toHaveTextContent('Obergrundstrasse 73')
    expect(address).toHaveTextContent('6003 Luzern')
    expect(footer.getByRole('link', { name: '041 322 26 26' })).toHaveAttribute(
      'href',
      'tel:+41413222626'
    )
    expect(
      footer.getByRole('link', { name: 'info@apptiva.ch' })
    ).toHaveAttribute('href', 'mailto:info@apptiva.ch')
    expect(
      footer.getAllByRole('link', { name: 'Impressum' }).length
    ).toBeGreaterThan(0)
    expect(
      footer.getByRole('link', { name: 'Datenschutzerklärung' })
    ).toHaveAttribute('href', '/datenschutzerklaerung')
  })
})
