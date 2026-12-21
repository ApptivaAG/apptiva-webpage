import { beforeEach, describe, expect, it, vi } from 'vitest'
import redirects from '../../../redirects'

const { getPosts, load } = vi.hoisted(() => ({
  getPosts: vi.fn(),
  load: vi.fn(),
}))
vi.mock('@/domain/blog/repository', () => ({ getPosts }))
vi.mock('@/sanity/lib/sanityFetch', () => ({ load }))

import { authorProfilesQuery } from '@/domain/author-profile'
import type { CmsBlog } from '@/domain/types'
import { buildSitePages, getSitePages, type SitePageData } from '../site-pages'

const updated = '2026-01-02T03:04:05.000Z'

function data(overrides: Partial<SitePageData> = {}): SitePageData {
  return {
    posts: [],
    authors: [],
    services: [],
    projects: [],
    glossary: [],
    ...overrides,
  }
}

function post(
  slug: string | undefined,
  title: string,
  tags: string[] = []
): CmsBlog {
  return {
    kind: 'cms',
    slug: slug as string,
    title,
    description: '',
    author: 'Autor',
    publishDate: updated,
    modifiedDate: updated,
    meta: { title, description: '' },
    content: undefined,
    tags,
  } as CmsBlog
}

function findPage(pages: ReturnType<typeof buildSitePages>, path: string) {
  return pages.find((sitePage) => sitePage.path === path)
}

describe('site page inventory', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('includes public static routes and excludes internal routes', () => {
    const pages = buildSitePages(data())
    const paths = pages.map(({ path }) => path)

    expect(paths).toEqual(
      expect.arrayContaining([
        '/',
        '/faq',
        '/media',
        '/seitenuebersicht',
        '/tracking',
        '/impressum',
      ])
    )
    expect(paths).not.toContain('/modules')
    expect(paths).not.toContain('/studio')
    expect(paths).not.toContain('/api/revalidate')
    expect(findPage(pages, '/tracking')?.sitemap).toBeUndefined()
  })

  it('permanently redirects the Angebot index to the root and excludes it from the inventory', () => {
    expect(redirects()).toContainEqual({
      source: '/angebot',
      destination: '/',
      permanent: true,
    })
    expect(findPage(buildSitePages(data()), '/angebot')).toBeUndefined()
  })

  it('permanently redirects the Forumsangebot to the root and excludes it from the inventory', () => {
    expect(redirects()).toContainEqual({
      source: '/forumsangebot',
      destination: '/',
      permanent: true,
    })
    expect(findPage(buildSitePages(data()), '/forumsangebot')).toBeUndefined()
  })

  it('adds the intended sitemap metadata to the new static pages', () => {
    const pages = buildSitePages(data())

    expect(findPage(pages, '/faq')?.sitemap).toMatchObject({
      changeFrequency: 'weekly',
      priority: 0.5,
    })
    expect(findPage(pages, '/media')?.sitemap).toMatchObject({
      changeFrequency: 'monthly',
      priority: 0.3,
    })
    expect(findPage(pages, '/seitenuebersicht')?.sitemap).toMatchObject({
      changeFrequency: 'weekly',
      priority: 0.3,
    })
  })

  it('does not invent modification dates for static pages', () => {
    const pages = buildSitePages(data())

    for (const sitePage of pages) {
      expect(sitePage.sitemap?.lastModified).toBeUndefined()
    }
  })

  it('creates service and project links with their canonical paths', () => {
    const pages = buildSitePages(
      data({
        services: [
          {
            slug: 'detail',
            _updatedAt: updated,
            header: {
              title: ' Service title ',
              meta: { title: 'Metadata title' },
            },
            subPageOf: {
              slug: 'chatbots',
              subPageOf: { slug: 'angebot', subPageOf: null },
            },
          },
        ] as unknown as SitePageData['services'],
        projects: [
          {
            slug: 'chatbot-project',
            _updatedAt: updated,
            projectName: 'Projektname',
            meta: { title: 'Metatitel' },
          },
        ] as unknown as SitePageData['projects'],
      })
    )

    expect(findPage(pages, '/angebot/angebot/chatbots/detail')).toMatchObject({
      title: 'Service title',
      group: 'angebot',
      sitemap: { lastModified: new Date(updated) },
    })
    expect(findPage(pages, '/projekte/chatbot-project')).toMatchObject({
      title: 'Projektname',
      group: 'projekte',
      sitemap: { lastModified: new Date(updated) },
    })
    expect(findPage(pages, '/projekte/chatbots')?.title).toBe('Chatbots')
    expect(findPage(pages, '/projekte/development')?.title).toBe(
      'Softwareentwicklung'
    )
  })

  it('separates posts by tag and labels them with their mapped title', () => {
    const pages = buildSitePages(
      data({
        posts: [
          post('article', 'Blog title'),
          { ...post('lesson', 'Lerntitel'), tags: ['Apptiva lernt'] },
        ],
      })
    )

    expect(findPage(pages, '/blog/article')).toMatchObject({
      title: 'Blog title',
      group: 'blog',
    })
    expect(findPage(pages, '/apptiva-lernt/lesson')).toMatchObject({
      title: 'Lerntitel',
      group: 'apptiva-lernt',
    })
  })

  it('uses author names and retains the current eligibility filters', () => {
    const pages = buildSitePages(
      data({
        authors: [
          { slug: 'max-muster', personName: 'Max Muster', _updatedAt: updated },
        ] as unknown as SitePageData['authors'],
      })
    )

    expect(findPage(pages, '/autoren/max-muster')?.title).toBe('Max Muster')
    expect(authorProfilesQuery.query).toContain(
      'active == true && authorProfile.enabled == true && defined(slug.current)'
    )
    expect(authorProfilesQuery.query).toContain('personName')
  })

  it('takes short descriptions from existing CMS fields', () => {
    const pages = buildSitePages(
      data({
        services: [
          {
            slug: 'meta',
            _updatedAt: updated,
            header: {
              title: 'Mit Meta',
              lead: 'Lead',
              meta: { description: ' Meta-Beschreibung ' },
            },
            subPageOf: null,
          },
          {
            slug: 'lead',
            _updatedAt: updated,
            header: { title: 'Nur Lead', lead: 'Lead-Text', meta: null },
            subPageOf: null,
          },
        ] as unknown as SitePageData['services'],
        projects: [
          {
            slug: 'projekt',
            _updatedAt: updated,
            projectName: 'Projekt',
            description: 'Projektbeschreibung',
            meta: { description: '' },
          },
        ] as unknown as SitePageData['projects'],
        glossary: [
          {
            slug: 'begriff',
            _updatedAt: updated,
            content: [],
            header: { title: 'Begriff', lead: '' },
            summary: [{ children: [{ text: 'Kurz ' }, { text: 'erklärt' }] }],
          },
        ] as unknown as SitePageData['glossary'],
        authors: [
          {
            slug: 'person',
            _updatedAt: updated,
            personName: 'Person',
            role: 'Entwickler',
            authorProfile: { headline: 'Schreibt über KI', meta: null },
          },
        ] as unknown as SitePageData['authors'],
      })
    )

    expect(findPage(pages, '/angebot/meta')?.description).toBe(
      'Meta-Beschreibung'
    )
    expect(findPage(pages, '/angebot/lead')?.description).toBe('Lead-Text')
    expect(findPage(pages, '/projekte/projekt')?.description).toBe(
      'Projektbeschreibung'
    )
    expect(findPage(pages, '/glossar/begriff')?.description).toBe(
      'Kurz erklärt'
    )
    expect(findPage(pages, '/autoren/person')?.description).toBe(
      'Schreibt über KI'
    )
    expect(findPage(pages, '/projekte/chatbots')?.description).toBeUndefined()
  })

  it('handles rich-text labels, blank titles, and slug fallbacks', () => {
    const pages = buildSitePages(
      data({
        services: [
          {
            slug: 'fallback-service',
            _updatedAt: updated,
            header: {
              title: [{ children: [{ text: 'Rich ' }, { text: 'title' }] }],
              meta: { title: 'Ignored title' },
            },
            subPageOf: null,
          },
          {
            slug: 'slug-fallback',
            _updatedAt: updated,
            header: { title: '   ', meta: { title: '  ' } },
            subPageOf: null,
          },
        ] as unknown as SitePageData['services'],
        glossary: [
          {
            slug: 'glossary-fallback',
            _updatedAt: updated,
            content: [],
            header: { title: '  ', meta: { title: ' Meta label ' } },
          },
        ] as unknown as SitePageData['glossary'],
      })
    )

    expect(findPage(pages, '/angebot/fallback-service')?.title).toBe(
      'Rich title'
    )
    expect(findPage(pages, '/angebot/slug-fallback')?.title).toBe(
      'slug fallback'
    )
    expect(findPage(pages, '/glossar/glossary-fallback')?.title).toBe(
      'Meta label'
    )
  })

  it('omits empty slugs, glossary entries without content, and redirect sources', () => {
    const pages = buildSitePages(
      data({
        services: [
          {
            slug: 'valid-child',
            _updatedAt: updated,
            header: {},
            subPageOf: { slug: '', subPageOf: null },
          },
          {
            slug: 'chatbot-content-management',
            _updatedAt: updated,
            header: {},
            subPageOf: { slug: 'chatbots', subPageOf: null },
          },
        ] as unknown as SitePageData['services'],
        posts: [
          post('', 'No slug'),
          { ...post('tailwindcss', 'Redirect'), tags: ['Apptiva lernt'] },
        ],
        glossary: [
          {
            slug: 'no-content',
            _updatedAt: updated,
            content: undefined,
            header: {},
          },
        ] as unknown as SitePageData['glossary'],
      })
    )

    expect(findPage(pages, '/angebot/undefined/valid-child')).toBeUndefined()
    expect(
      findPage(pages, '/angebot/chatbots/chatbot-content-management')
    ).toBeUndefined()
    expect(findPage(pages, '/apptiva-lernt/tailwindcss')).toBeUndefined()
    expect(findPage(pages, '/glossar/no-content')).toBeUndefined()
  })

  it('recognizes slash-normalized redirects but ignores the HTTPS catch-all', () => {
    const pages = buildSitePages(
      data({
        posts: [
          { ...post('tailwindcss', 'Redirect'), tags: ['Apptiva lernt'] },
          post('an-unredirected-article', 'Available'),
        ],
      })
    )
    expect(findPage(pages, '/apptiva-lernt/tailwindcss')).toBeUndefined()
    expect(findPage(pages, '/blog/an-unredirected-article')).toBeDefined()
    expect(findPage(pages, '/seitenuebersicht')).toBeDefined()
  })

  it('deduplicates by path without mutating source arrays', () => {
    const projects = [
      {
        slug: 'chatbots',
        _updatedAt: updated,
        projectName: 'Category collision',
      },
      { slug: 'same', _updatedAt: updated, projectName: 'First' },
      { slug: 'same', _updatedAt: updated, projectName: 'Second' },
    ] as unknown as SitePageData['projects']
    const originalProjects = [...projects]

    const pages = buildSitePages(data({ projects }))

    expect(findPage(pages, '/projekte/chatbots')?.title).toBe('Chatbots')
    expect(findPage(pages, '/projekte/same')?.title).toBe('First')
    expect(pages.filter(({ path }) => path === '/projekte/same')).toHaveLength(
      1
    )
    expect(projects).toEqual(originalProjects)
  })

  it('loads the inventory using published data, cache tags, and getPosts', async () => {
    getPosts.mockResolvedValue([])
    load.mockResolvedValue({ published: [] })

    await getSitePages()

    expect(getPosts).toHaveBeenCalledOnce()
    expect(load).toHaveBeenCalledTimes(4)
    expect(load).toHaveBeenCalledWith(authorProfilesQuery, false, {}, [
      'person',
    ])
    expect(load).toHaveBeenCalledWith(
      expect.objectContaining({ query: expect.any(String) }),
      false,
      undefined,
      ['service-page']
    )
    expect(load.mock.calls.map(([, , , tags]) => tags)).toEqual(
      expect.arrayContaining([
        ['person'],
        ['service-page'],
        ['project', 'customer'],
        ['glossary'],
      ])
    )
  })
})
