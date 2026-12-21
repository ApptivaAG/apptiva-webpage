import { beforeEach, describe, expect, it, vi } from 'vitest'

const { draftMode, load, notFound } = vi.hoisted(() => ({
  draftMode: vi.fn(),
  load: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND')
  }),
}))

vi.mock('next/headers', () => ({ draftMode }))
vi.mock('next/navigation', () => ({ notFound }))
vi.mock('@/sanity/lib/sanityFetch', () => ({ load }))
vi.mock('@/sanity/lib/queries', () => ({ projectBySlugQuery: {} }))
vi.mock('./detail', () => ({ default: () => null }))
vi.mock('./detail-preview', () => ({ default: () => null }))

import { ProjectPage, projectMetadata } from './detail-page'

describe('projectMetadata', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads unpublished projects in draft mode', async () => {
    draftMode.mockResolvedValue({ isEnabled: true })
    load.mockResolvedValue({
      published: {
        projectName: 'HSLU Curriculum Konfigurator',
        slug: 'hslu-curriculum-konfigurator',
        tags: ['Webentwicklung'],
      },
    })

    const metadata = await projectMetadata(
      'hslu-curriculum-konfigurator',
      'dev'
    )

    expect(load).toHaveBeenCalledWith(
      expect.anything(),
      true,
      { slug: 'hslu-curriculum-konfigurator' },
      ['project', 'customer']
    )
    expect(metadata.title).toBe('HSLU Curriculum Konfigurator | Projekte')
    expect(notFound).not.toHaveBeenCalled()
  })

  it('keeps unpublished projects unavailable outside draft mode', async () => {
    draftMode.mockResolvedValue({ isEnabled: false })
    load.mockResolvedValue({ published: null })

    await expect(
      projectMetadata('hslu-curriculum-konfigurator', 'dev')
    ).rejects.toThrow('NEXT_NOT_FOUND')
    expect(load).toHaveBeenCalledWith(
      expect.anything(),
      false,
      { slug: 'hslu-curriculum-konfigurator' },
      ['project', 'customer']
    )
  })

  it('still rejects projects in the wrong category in draft mode', async () => {
    draftMode.mockResolvedValue({ isEnabled: true })
    load.mockResolvedValue({ published: { tags: ['Chatbots'] } })

    await expect(
      projectMetadata('hslu-curriculum-konfigurator', 'dev')
    ).rejects.toThrow('NEXT_NOT_FOUND')
  })

  it('renders the not found page for missing projects even in draft mode', async () => {
    draftMode.mockResolvedValue({ isEnabled: true })
    load.mockResolvedValue({ published: null, draft: { data: null } })

    await expect(
      ProjectPage({ params: { slug: 'missing-project' }, category: 'dev' })
    ).rejects.toThrow('NEXT_NOT_FOUND')
  })

  it('tags project details with customer dependencies', async () => {
    draftMode.mockResolvedValue({ isEnabled: false })
    load.mockResolvedValue({
      published: { slug: 'example-project', tags: ['Webentwicklung'] },
    })

    await ProjectPage({ params: { slug: 'example-project' }, category: 'dev' })

    expect(load).toHaveBeenCalledWith(
      expect.anything(),
      false,
      { slug: 'example-project' },
      ['project', 'customer', 'example-project']
    )
  })
})
