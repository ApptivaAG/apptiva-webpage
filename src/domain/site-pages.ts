import type { InferResultType } from 'groqd'
import type { MetadataRoute } from 'next'
import { authorProfilesQuery } from '@/domain/author-profile'
import { hasTag } from '@/domain/blog/mappers'
import { getPosts } from '@/domain/blog/repository'
import { buildServiceUrl } from '@/domain/service-path'
import type { CmsBlog } from '@/domain/types'
import {
  type GlossaryQueryData,
  glossaryQuery,
  projectsQuery,
  type ServicesQueryData,
  servicesQuery,
} from '@/sanity/lib/queries'
import { load } from '@/sanity/lib/sanityFetch'
import portableTextToString from '@/utils/portable-text-to-string'
import redirects from '../../redirects'

export const sitePageGroups = [
  { id: 'apptiva', title: 'Apptiva' },
  { id: 'angebot', title: 'Angebot' },
  { id: 'projekte', title: 'Projekte' },
  { id: 'wissen', title: 'Wissen' },
  { id: 'blog', title: 'Blog' },
  { id: 'apptiva-lernt', title: 'Apptiva lernt' },
  { id: 'glossar', title: 'Glossar' },
  { id: 'autoren', title: 'Autoren' },
  { id: 'rechtliches', title: 'Rechtliches' },
] as const

export type SitePageGroup = (typeof sitePageGroups)[number]['id']

type SitemapFrequency = NonNullable<
  MetadataRoute.Sitemap[number]['changeFrequency']
>

export type SitePage = {
  path: `/${string}`
  title: string
  description?: string
  group: SitePageGroup
  sitemap?: {
    lastModified?: Date
    changeFrequency: SitemapFrequency
    priority: number
  }
}

export type SitePageData = {
  posts: CmsBlog[]
  authors: InferResultType<typeof authorProfilesQuery>
  services: ServicesQueryData
  projects: InferResultType<typeof projectsQuery>
  glossary: GlossaryQueryData
}

const redirectSources = new Set(
  redirects()
    .map(({ source }) => source)
    .filter((source) => source !== '/:path*')
    .map(normalizePath)
)

export function buildSitePages(data: SitePageData): SitePage[] {
  const pages: SitePage[] = [
    page('/', 'Apptiva', 'apptiva', 'weekly', 1),
    page('/angebot', 'Angebot', 'angebot', 'monthly', 0.8),
    page(
      '/angebot/chatbots/demo-vereinbaren',
      'Chatbot-Demo vereinbaren',
      'angebot',
      'monthly',
      0.9
    ),
    page('/ueber-uns', 'Über uns', 'apptiva', 'monthly', 0.8),
    page('/kontakt', 'Kontakt', 'apptiva', 'monthly', 0.8),
    page('/media', 'Media', 'apptiva', 'monthly', 0.3),
    page('/seitenuebersicht', 'Alle Seiten', 'apptiva', 'weekly', 0.3),
    page('/projekte', 'Projekte', 'projekte', 'weekly', 0.8),
    page('/projekte/chatbots', 'Chatbots', 'projekte', 'weekly', 0.8),
    page(
      '/projekte/development',
      'Softwareentwicklung',
      'projekte',
      'weekly',
      0.8
    ),
    page('/wissen', 'Wissen', 'wissen', 'weekly', 0.5),
    page('/faq', 'Häufige Fragen', 'wissen', 'weekly', 0.5),
    page('/blog', 'Blog', 'blog', 'daily', 0.5),
    page('/apptiva-lernt', 'Apptiva lernt', 'apptiva-lernt', 'weekly', 0.5),
    page('/glossar', 'Glossar', 'glossar', 'weekly', 0.5),
    page('/forumsangebot', 'Forumsangebot', 'angebot', 'monthly', 0.5),
    page('/impressum', 'Impressum', 'rechtliches', 'monthly', 0.3),
    page(
      '/datenschutzerklaerung',
      'Datenschutzerklärung',
      'rechtliches',
      'monthly',
      0.3
    ),
    {
      path: '/tracking',
      title: 'Analytics ausschliessen',
      group: 'rechtliches',
    },
  ]

  for (const service of data.services) {
    if (
      !isNonEmptyString(service.slug) ||
      !hasServiceSlugs(service.subPageOf)
    ) {
      continue
    }
    const path = buildServiceUrl(service.slug, service.subPageOf)
    const title = firstLabel(
      titleToString(service.header?.title),
      service.header?.meta?.title
    )
    pages.push({
      path,
      title: title ?? fallbackTitle(service.slug),
      description: firstLabel(
        service.header?.meta?.description,
        service.header?.lead
      ),
      group: 'angebot',
      sitemap: {
        lastModified: new Date(service._updatedAt),
        changeFrequency: 'weekly',
        priority: 0.9,
      },
    })
  }

  for (const project of data.projects) {
    if (!isNonEmptyString(project.slug)) continue
    pages.push({
      path: `/projekte/${project.slug}`,
      title:
        firstLabel(project.projectName, project.meta?.title) ??
        fallbackTitle(project.slug),
      description: firstLabel(project.meta?.description, project.description),
      group: 'projekte',
      sitemap: {
        lastModified: new Date(project._updatedAt),
        changeFrequency: 'weekly',
        priority: 0.5,
      },
    })
  }

  for (const post of data.posts) {
    if (!isNonEmptyString(post.slug)) continue
    const group = hasTag('apptiva-lernt')(post) ? 'apptiva-lernt' : 'blog'
    pages.push({
      path: `/${group}/${post.slug}`,
      title: firstLabel(post.title) ?? fallbackTitle(post.slug),
      description: firstLabel(post.meta?.description, post.description),
      group,
      sitemap: {
        lastModified: new Date(post.publishDate),
        changeFrequency: 'weekly',
        priority: 0.5,
      },
    })
  }

  for (const glossaryEntry of data.glossary) {
    if (!glossaryEntry.content || !isNonEmptyString(glossaryEntry.slug))
      continue
    const title = firstLabel(
      titleToString(glossaryEntry.header?.title),
      glossaryEntry.header?.meta?.title
    )
    pages.push({
      path: `/glossar/${glossaryEntry.slug}`,
      title: title ?? fallbackTitle(glossaryEntry.slug),
      description: firstLabel(
        glossaryEntry.header?.meta?.description,
        glossaryEntry.header?.lead,
        glossaryEntry.summary ? titleToString(glossaryEntry.summary) : undefined
      ),
      group: 'glossar',
      sitemap: {
        lastModified: new Date(glossaryEntry._updatedAt),
        changeFrequency: 'weekly',
        priority: 0.5,
      },
    })
  }

  for (const author of data.authors) {
    if (!isNonEmptyString(author.slug)) continue
    pages.push({
      path: `/autoren/${author.slug}`,
      title: firstLabel(author.personName) ?? fallbackTitle(author.slug),
      description: firstLabel(
        author.authorProfile?.meta?.description,
        author.authorProfile?.headline,
        author.authorProfile?.introduction,
        author.role
      ),
      group: 'autoren',
      sitemap: {
        lastModified: new Date(author._updatedAt),
        changeFrequency: 'monthly',
        priority: 0.6,
      },
    })
  }

  const uniquePages = new Map<string, SitePage>()
  for (const sitePage of pages) {
    const path = normalizePath(sitePage.path)
    if (isRedirected(path) || uniquePages.has(path)) continue
    uniquePages.set(path, { ...sitePage, path: path as `/${string}` })
  }
  return [...uniquePages.values()]
}

export async function getSitePages(): Promise<SitePage[]> {
  const [posts, authorResult, serviceResult, projectResult, glossaryResult] =
    await Promise.all([
      getPosts(),
      load(authorProfilesQuery, false, {}, ['person']),
      load(servicesQuery, false, undefined, ['service-page']),
      load(projectsQuery, false, undefined, ['project']),
      load(glossaryQuery, false, undefined, ['glossary']),
    ])

  return buildSitePages({
    posts,
    authors: authorResult.published,
    services: serviceResult.published,
    projects: projectResult.published,
    glossary: glossaryResult.published,
  })
}

function page(
  path: `/${string}`,
  title: string,
  group: SitePageGroup,
  changeFrequency: SitemapFrequency,
  priority: number
): SitePage {
  return {
    path,
    title,
    group,
    sitemap: {
      changeFrequency,
      priority,
    },
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function firstLabel(...labels: (string | undefined)[]) {
  return labels.map((label) => label?.trim()).find(Boolean)
}

function fallbackTitle(slug: string) {
  return slug.split('/').at(-1)?.replaceAll('-', ' ') ?? ''
}

function titleToString(title: unknown): string | undefined {
  if (typeof title === 'string') return title
  if (!Array.isArray(title)) return undefined
  return portableTextToString(
    title as Parameters<typeof portableTextToString>[0]
  )
}

function hasServiceSlugs(parent: unknown): boolean {
  if (parent === undefined || parent === null) return true
  if (typeof parent !== 'object' || !('slug' in parent)) return false
  const subPage = parent as { slug?: unknown; subPageOf?: unknown }
  return isNonEmptyString(subPage.slug) && hasServiceSlugs(subPage.subPageOf)
}

function normalizePath(path: string) {
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`
  return withLeadingSlash.length > 1
    ? withLeadingSlash.replace(/\/+$/, '')
    : withLeadingSlash
}

function isRedirected(path: string) {
  return redirectSources.has(normalizePath(path))
}
