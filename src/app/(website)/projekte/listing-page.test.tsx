import { beforeEach, describe, expect, it, vi } from 'vitest'

const { draftMode, load } = vi.hoisted(() => ({
  draftMode: vi.fn(),
  load: vi.fn(),
}))

vi.mock('next/headers', () => ({ draftMode }))
vi.mock('@/sanity/lib/sanityFetch', () => ({ load }))
vi.mock('@/sanity/lib/queries', () => ({ projectsQuery: {} }))
vi.mock('./list', () => ({ default: () => null }))
vi.mock('./preview', () => ({ default: () => null }))

import { ProjectListing } from './listing-page'

describe('ProjectListing', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it.each([false, true])(
    'tags project listings with customer dependencies in draft mode %s',
    async (isEnabled) => {
      draftMode.mockResolvedValue({ isEnabled })
      load.mockResolvedValue({ published: [], draft: { data: [] } })

      await ProjectListing({})

      expect(load).toHaveBeenCalledWith(
        expect.anything(),
        isEnabled,
        undefined,
        ['project', 'customer']
      )
    }
  )
})
