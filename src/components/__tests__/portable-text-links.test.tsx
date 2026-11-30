import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import GlossaryPortableText from '@/app/(website)/glossar/[slug]/glossar-portable-text'
import type { PortableText } from '@/domain/types'
import BlogPortableText from '../blog-portable-text'
import ProjectPortableText from '../project-portable-text'
import StyledPortableText from '../styled-portable-text'

vi.mock('@/components/sanity-image', () => ({ default: () => null }))
vi.mock('@/components/page-header', () => ({ leadStyle: '' }))

const renderers = [
  [
    'styled',
    (content: PortableText) => <StyledPortableText content={content} />,
  ],
  [
    'project',
    (content: PortableText) => <ProjectPortableText content={content} />,
  ],
  [
    'blog',
    (content: PortableText) => (
      <BlogPortableText content={content} Code={() => null} />
    ),
  ],
  [
    'glossary',
    (content: PortableText) => <GlossaryPortableText content={content} />,
  ],
] as const

function linkContent(href: string): PortableText {
  return [
    {
      _type: 'block',
      _key: 'paragraph',
      style: 'normal',
      markDefs: [{ _type: 'link', _key: 'link', href }],
      children: [
        { _type: 'span', _key: 'text', marks: ['link'], text: 'Read more' },
      ],
    },
  ]
}

describe.each(renderers)('%s rich-text links', (_name, renderer) => {
  it.each([
    'http://apptiva.ch/kontakt',
    'https://apptiva.ch/kontakt?ref=blog#formular',
    'http://www.apptiva.ch/kontakt',
    'https://www.apptiva.ch/kontakt?ref=blog#formular',
    'https://APPTIVA.CH/kontakt',
    'HTTPS://www.apptiva.ch/kontakt',
    '/kontakt?ref=blog#formular',
    '#formular',
    'mailto:info@apptiva.ch',
    'tel:+41415100300',
  ])('keeps %s in the current tab without rewriting it', (href) => {
    render(renderer(linkContent(href)))

    const link = screen.getByRole('link', { name: 'Read more' })
    expect(link).toHaveAttribute('href', href)
    expect(link).not.toHaveAttribute('target')
  })

  it.each([
    'http://example.com/kontakt',
    'https://example.com/kontakt',
    'https://jobs.apptiva.ch/kontakt',
    'https://klar.apptiva.ch',
    'https://apptiva.ch.example.com/kontakt',
    'https://www.apptiva.ch.example.com/kontakt',
    'https://notapptiva.ch/kontakt',
    'https://apptiva.ch@example.com/kontakt',
    'https://example.com/apptiva.ch',
    'http-invalid',
  ])('preserves new-tab behavior for %s', (href) => {
    render(renderer(linkContent(href)))

    const link = screen.getByRole('link', { name: 'Read more' })
    expect(link).toHaveAttribute('href', href)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noindex nofollow')
  })
})
