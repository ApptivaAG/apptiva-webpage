import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { PortableText } from '@/domain/types'
import ProjectPortableText from '../project-portable-text'

vi.mock('@/components/sanity-image', () => ({
  default: ({
    image,
    className,
  }: {
    image: { alt?: string }
    className?: string
  }) => <img alt={image.alt} className={className} />,
}))

describe('project inline images', () => {
  it('adds a subtle border and rounded corners', () => {
    const content = [
      {
        _type: 'image',
        _key: 'screenshot',
        alt: 'Module selection screenshot',
        asset: { _type: 'reference', _ref: 'image-screenshot-1200x800-png' },
      },
    ] as unknown as PortableText

    render(<ProjectPortableText content={content} />)

    expect(screen.getByRole('img')).toHaveClass(
      'rounded-lg',
      'border',
      'border-primary/15'
    )
  })
})
