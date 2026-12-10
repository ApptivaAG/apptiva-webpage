import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { CmsBlog } from '@/domain/types'
import { BlogTeaser } from '../blog-teaser'

vi.mock('@/components/sanity-image', () => ({ default: () => null }))

const post: CmsBlog = {
  kind: 'cms',
  title: 'Individuelle Softwareentwicklung',
  description:
    'Standardsoftware passt oft zu den meisten Anforderungen, aber nicht immer zu deinen Prozessen. Wenn Mitarbeitende mit Excel-Listen arbeiten, Daten mehrfach erfassen und Informationen verteilen, hilft individuelle Software.',
  slug: 'individuelle-softwareentwicklung',
  author: 'Max Muster',
  publishDate: '2026-01-15T09:00:00Z',
  modifiedDate: '2026-01-15T09:00:00Z',
  meta: {
    title: 'Individuelle Softwareentwicklung',
    description: 'Software nach Mass für dein Unternehmen',
  },
  content: undefined,
  image: undefined,
}

describe('BlogTeaser', () => {
  it.each([
    { intent: 'light', parentSlug: 'blog' },
    { intent: 'light', parentSlug: 'apptiva-lernt' },
    { intent: 'dark', parentSlug: 'blog' },
    { intent: 'dark', parentSlug: 'apptiva-lernt' },
  ] as const)(
    'uses compact excerpt spacing for $intent cards in /$parentSlug',
    ({ intent, parentSlug }) => {
      const { container } = render(
        <BlogTeaser
          slug={post.slug}
          post={post}
          intent={intent}
          parentSlug={parentSlug}
        />
      )

      const excerpt = screen.getByText(post.description)
      expect(excerpt).toHaveClass('line-clamp-5', 'leading-snug')
      expect(screen.getByText(post.title)).toHaveClass('leading-5')
      expect(screen.getByRole('link', { name: /Zum Artikel/ })).toHaveAttribute(
        'href',
        `/${parentSlug}/${post.slug}`
      )
      expect(container.firstElementChild).toHaveClass(
        intent === 'light' ? 'bg-base-white' : 'bg-primary'
      )
    }
  )
})
