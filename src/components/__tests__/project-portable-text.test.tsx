import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { PortableText } from '@/domain/types'
import ProjectPortableText from '../project-portable-text'

vi.mock('@/components/sanity-image', () => ({
  default: ({
    image,
    className,
    size,
  }: {
    image: { alt?: string }
    className?: string
    size?: string
  }) => <img alt={image.alt} className={className} data-size={size} />,
}))

describe('project quotes', () => {
  const quote = (spans: Array<{ text: string; marks: string[] }>) =>
    [
      {
        _type: 'block',
        _key: 'quote',
        style: 'blockquote',
        markDefs: [],
        children: spans.map((span, index) => ({
          _type: 'span',
          _key: `span-${index}`,
          ...span,
        })),
      },
    ] as unknown as PortableText

  it('renders the quote with name and role as a caption', () => {
    render(
      <ProjectPortableText
        content={quote([
          { text: 'Super gelöst!', marks: [] },
          {
            text: 'Yanick Fischer, Student der Hochschule Luzern',
            marks: ['em'],
          },
        ])}
      />
    )

    expect(screen.getByRole('figure')).toBeInTheDocument()
    expect(screen.getByText(/Super gelöst!/).tagName).toBe('BLOCKQUOTE')
    expect(screen.getByText('Yanick Fischer')).toHaveClass('font-bold')
    expect(screen.getByText('Student der Hochschule Luzern')).toBeVisible()
  })

  it('keeps a plain blockquote when no source is given', () => {
    render(
      <ProjectPortableText content={quote([{ text: 'Nur Text', marks: [] }])} />
    )

    expect(screen.queryByRole('figure')).not.toBeInTheDocument()
    expect(screen.getByText('Nur Text').closest('blockquote')).not.toBeNull()
  })
})

describe('project inline images', () => {
  it('renders article-sized responsive images with a subtle border', () => {
    const content = [
      {
        _type: 'image',
        _key: 'screenshot',
        alt: 'Module selection screenshot',
        asset: {
          _type: 'reference',
          _ref: 'image-cd85e78192b72e7b86670c0f709daca9c5b36fd1-2487x1679-png',
        },
      },
    ] as unknown as PortableText

    render(<ProjectPortableText content={content} />)

    expect(screen.getByRole('img')).toHaveClass(
      'rounded-lg',
      'border',
      'border-primary/15'
    )
    expect(screen.getByRole('img')).toHaveAttribute('data-size', 'content')
  })
})
