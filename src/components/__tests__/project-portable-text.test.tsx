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
