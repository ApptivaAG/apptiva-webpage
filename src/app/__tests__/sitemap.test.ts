import { describe, expect, it, vi } from 'vitest'

const { getSitePages } = vi.hoisted(() => ({ getSitePages: vi.fn() }))
vi.mock('@/domain/site-pages', () => ({ getSitePages }))

import sitemap from '../sitemap'

describe('sitemap adapter', () => {
  it('maps only sitemap fields to absolute URLs and handles the homepage', async () => {
    const lastModified = new Date('2026-02-03T04:05:06.000Z')
    getSitePages.mockResolvedValue([
      {
        path: '/',
        title: 'Home',
        group: 'apptiva',
        sitemap: { lastModified, changeFrequency: 'weekly', priority: 1 },
      },
      {
        path: '/blog/beitrag',
        title: 'Beitrag',
        group: 'blog',
        sitemap: { lastModified, changeFrequency: 'daily', priority: 0.5 },
      },
      {
        path: '/tracking',
        title: 'Tracking',
        group: 'rechtliches',
      },
    ])

    const result = await sitemap()

    expect(result).toEqual([
      {
        url: 'https://apptiva.ch',
        lastModified,
        changeFrequency: 'weekly',
        priority: 1,
      },
      {
        url: 'https://apptiva.ch/blog/beitrag',
        lastModified,
        changeFrequency: 'daily',
        priority: 0.5,
      },
    ])
    expect(result[0]).not.toHaveProperty('title')
    expect(result[0]).not.toHaveProperty('group')
  })
})
