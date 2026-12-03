import { render, within } from '@testing-library/react'
import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import Footer from '../footer'

vi.mock('next/image', () => ({
  default: ({ src, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={typeof src === 'string' ? src : ''} {...props} />
  ),
}))

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

vi.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: () => {}, inView: true }),
}))

vi.mock('../newsletter/newsletter-form', () => ({
  default: () => <div data-testid="newsletter-form" />,
}))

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
