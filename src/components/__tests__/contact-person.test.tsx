import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { PersonData } from '@/sanity/lib/queries'
import ContactPerson from '../contact-person'

vi.mock('@/components/chat-input', () => ({ default: () => null }))
vi.mock('@/sanity/env', () => ({ projectId: 'testproject', dataset: 'test' }))
vi.mock('next/image', () => ({ default: () => null }))
vi.mock('next-sanity/image', () => ({
  Image: ({ alt, src }: { alt: string; src: string }) => (
    <img alt={alt} src={src} />
  ),
}))

const portrait = {
  _type: 'image',
  _key: null,
  alt: 'Porträt',
  asset: {
    _id: 'image-abc123-360x360-png',
    _type: 'sanity.imageAsset',
    _rev: 'revision',
    extension: 'png',
    mimeType: 'image/png',
    originalFilename: 'portrait.png',
    path: 'images/testproject/test/abc123-360x360.png',
    sha1hash: 'abc123',
    size: 100,
    url: 'https://cdn.sanity.io/images/testproject/test/abc123-360x360.png',
    _updatedAt: null,
    metadata: { lqip: '' },
  },
}

const person: PersonData = {
  personName: 'Max Muster',
  slug: undefined,
  hasAuthorProfile: false,
  active: true,
  image: null,
  imageWithoutBackground: portrait,
  role: undefined,
  slogan: undefined,
  contact: { mail: 'max@example.com', phone: '041 322 26 26' },
}

describe('ContactPerson', () => {
  it('renders the portrait when its asset exists', () => {
    render(<ContactPerson person={person} content={undefined} />)

    expect(screen.getByAltText('Kontakt')).toHaveAttribute(
      'src',
      portrait.asset.url
    )
  })

  it.each([
    ['missing image', null],
    ['missing asset', { ...portrait, asset: null }],
  ])('keeps contact details visible with a %s', (_label, image) => {
    // Draft query results can contain a null dereferenced asset.
    const draftPerson = {
      ...person,
      imageWithoutBackground: image,
    } as PersonData

    render(<ContactPerson person={draftPerson} content={undefined} />)

    expect(screen.queryByAltText('Kontakt')).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'max@example.com' })
    ).toHaveAttribute('href', 'mailto:max@example.com')
    expect(
      screen.getByRole('link', { name: 'Kontakt aufnehmen' })
    ).toBeInTheDocument()
  })
})
