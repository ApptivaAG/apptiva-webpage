import { describe, expect, it, vi } from 'vitest'

vi.mock('@sanity/orderable-document-list', () => ({
  orderRankField: () => ({ name: 'orderRank', type: 'string', hidden: true }),
  orderRankOrdering: {
    name: 'ordered',
    by: [{ field: 'orderRank', direction: 'asc' }],
  },
}))
vi.mock('sanity', () => ({
  defineType: (definition: unknown) => definition,
  defineField: (definition: unknown) => definition,
  defineArrayMember: (definition: unknown) => definition,
}))
vi.mock('@/sanity/components/active-switch', () => ({ default: () => null }))

import person from '../person'

describe('person Studio preview', () => {
  it('uses the name, role and portrait instead of the first string field', () => {
    expect(person.fields[0].name).toBe('orderRank')
    expect(person.preview?.select).toEqual({
      title: 'personName',
      subtitle: 'role',
      media: 'image',
    })
  })
})
