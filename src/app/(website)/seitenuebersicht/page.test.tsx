import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const { getSitePages } = vi.hoisted(() => ({ getSitePages: vi.fn() }))
vi.mock('@/domain/site-pages', () => ({
  getSitePages,
  sitePageGroups: [
    { id: 'apptiva', title: 'Apptiva' },
    { id: 'angebot', title: 'Angebot' },
    { id: 'wissen', title: 'Wissen' },
    { id: 'blog', title: 'Blog' },
  ],
}))
vi.mock('@/components/page-header', () => ({
  PageHeader: ({ title }: { title: string }) => (
    <header>
      <h1>{title}</h1>
    </header>
  ),
}))

import SitePagesOverview, { metadata } from './page'

describe('site pages overview', () => {
  it('renders groups in order and links alphabetically, omitting empty groups', async () => {
    getSitePages.mockResolvedValue([
      { path: '/kontakt', title: 'Kontakt', group: 'apptiva' },
      { path: '/', title: 'Apptiva', group: 'apptiva' },
      { path: '/angebote/z', title: 'Zweite Seite', group: 'angebot' },
      {
        path: '/angebote/a',
        title: 'Erste Seite',
        description: 'Text aus dem CMS',
        group: 'angebot',
      },
      { path: '/faq', title: 'Fragen', group: 'wissen' },
    ])

    render(await SitePagesOverview())

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Alles von Apptiva auf einen Blick',
      })
    ).toBeTruthy()
    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent)
    ).toEqual(['Apptiva', 'Angebot', 'Wissen'])

    const offerGroup = screen
      .getByRole('heading', {
        level: 2,
        name: 'Angebot',
      })
      .closest('section')
    expect(offerGroup).not.toBeNull()
    expect(
      within(offerGroup as HTMLElement)
        .getAllByRole('link')
        .map((link) => [link.getAttribute('href'), link.textContent])
    ).toEqual([
      ['/angebote/a', 'Erste SeiteText aus dem CMS'],
      ['/angebote/z', expect.stringMatching(/^Zweite Seite.+/)],
    ])
    expect(screen.queryByRole('heading', { name: 'Blog' })).toBeNull()
  })

  it('defines canonical and Open Graph metadata', () => {
    expect(metadata).toMatchObject({
      title: 'Seitenübersicht: Angebote, Projekte & Wissen',
      description:
        'Alle Seiten von Apptiva im Überblick: Finde Angebote zu Chatbots, Business-KI und Softwareentwicklung sowie Projekte, Fachwissen und Kontakt.',
      alternates: { canonical: '/seitenuebersicht' },
      openGraph: {
        title: 'Seitenübersicht: Angebote, Projekte & Wissen',
        description:
          'Alle Seiten von Apptiva im Überblick: Finde Angebote zu Chatbots, Business-KI und Softwareentwicklung sowie Projekte, Fachwissen und Kontakt.',
        url: '/seitenuebersicht',
      },
    })
  })
})
