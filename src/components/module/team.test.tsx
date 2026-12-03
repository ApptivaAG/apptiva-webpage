import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { ModuleData, PersonData } from '@/sanity/lib/queries'
import Team from './team'

vi.mock('../sanity-image', () => ({ default: () => null }))
vi.mock('../styled-portable-text', () => ({ default: () => null }))
vi.mock('../ui/carousel', () => ({
  Carousel: ({
    children,
    numberOfSlides,
  }: {
    children: ReactNode
    numberOfSlides: number
  }) => (
    <div data-testid="carousel" data-slides={numberOfSlides}>
      {children}
    </div>
  ),
  CarouselContent: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  CarouselItem: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}))

const person = (
  personName: string,
  contact: PersonData['contact'] = null
): PersonData => ({
  personName,
  active: true,
  hasAuthorProfile: false,
  slug: undefined,
  role: undefined,
  slogan: undefined,
  image: null,
  imageWithoutBackground: null,
  contact,
})

describe('Team carousel', () => {
  it('renders the CMS sequence without forcing contact people first', () => {
    const withoutContact = person('Brigitte')
    const withContact = person('Philip', {
      mail: 'philip@example.com',
      phone: '041 123 45 67',
    })
    const module = {
      _key: 'team',
      title: 'Team',
      type: 'team',
      persons: [withoutContact, withContact],
    } as ModuleData
    const { rerender } = render(<Team module={module} />)
    expect(
      screen
        .getAllByRole('heading', { level: 4 })
        .map((heading) => heading.textContent)
    ).toEqual(['Brigitte', 'Philip'])
    expect(screen.getByTestId('carousel')).toHaveAttribute('data-slides', '2')

    rerender(
      <Team module={{ ...module, persons: [withContact, withoutContact] }} />
    )
    expect(
      screen
        .getAllByRole('heading', { level: 4 })
        .map((heading) => heading.textContent)
    ).toEqual(['Philip', 'Brigitte'])
  })
})
