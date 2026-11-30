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
