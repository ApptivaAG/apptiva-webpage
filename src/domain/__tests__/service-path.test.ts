import { describe, expect, it } from 'vitest'
import { buildServicePath, buildServiceUrl } from '../service-path'

describe('service path helpers', () => {
  it('builds paths for root services', () => {
    expect(buildServicePath('chatbots')).toBe('chatbots')
    expect(buildServiceUrl('chatbots')).toBe('/angebot/chatbots')
  })

  it('builds paths for child services', () => {
    const parent = { slug: 'chatbots', subPageOf: null }
    expect(buildServicePath('demo', parent)).toBe('chatbots/demo')
    expect(buildServiceUrl('demo', parent)).toBe('/angebot/chatbots/demo')
  })

  it('builds paths for multiple ancestor levels', () => {
    const parent = {
      slug: 'entwicklung',
      subPageOf: {
        slug: 'digitalisierung',
        subPageOf: { slug: 'angebot', subPageOf: null },
      },
    }
    expect(buildServicePath('apps', parent)).toBe(
      'angebot/digitalisierung/entwicklung/apps'
    )
    expect(buildServiceUrl('apps', parent)).toBe(
      '/angebot/angebot/digitalisierung/entwicklung/apps'
    )
  })
})
