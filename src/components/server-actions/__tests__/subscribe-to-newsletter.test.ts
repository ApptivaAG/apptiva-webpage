import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { subscribeToNewsletter } from '../subscribe-to-newsletter'

describe('subscribeToNewsletter', () => {
  const mockFetch = vi.fn()

  function form(email = 'alex@example.com', name?: string) {
    const data = new FormData()
    data.set('email', email)
    if (name !== undefined) data.set('name', name)
    return data
  }

  beforeEach(() => {
    vi.stubEnv('MAIL_CHIMP_API_KEY', 'test-key-us13')
    vi.stubGlobal('fetch', mockFetch)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mockFetch.mockReset()
    mockFetch.mockResolvedValue(
      new Response(JSON.stringify({ status: 'subscribed' }))
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  for (const name of [undefined, 'Alex']) {
    it(`subscribes ${name ? 'with' : 'without'} a first name`, async () => {
      const result = await subscribeToNewsletter(
        { state: 'idle' },
        form('alex@example.com', name)
      )

      expect(result).toEqual({
        state: 'success',
        email: 'alex@example.com',
        name,
      })
      expect(mockFetch).toHaveBeenCalledExactlyOnceWith(
        'https://us13.api.mailchimp.com/3.0/lists/9612e94e98/members/alex%40example.com',
        {
          method: 'PUT',
          headers: {
            Authorization: `Basic ${Buffer.from('apikey:test-key-us13').toString('base64')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email_address: 'alex@example.com',
            status_if_new: 'subscribed',
            ...(name ? { merge_fields: { FNAME: name } } : {}),
          }),
          redirect: 'error',
          cache: 'no-store',
          signal: expect.any(AbortSignal),
        }
      )
    })
  }

  it('encodes the email as a single URL path segment', async () => {
    await subscribeToNewsletter(
      { state: 'idle' },
      form('alex+tag/test@example.com')
    )
    expect(mockFetch.mock.calls[0][0]).toBe(
      'https://us13.api.mailchimp.com/3.0/lists/9612e94e98/members/alex%2Btag%2Ftest%40example.com'
    )
  })

  it('rejects missing and non-string email fields without a request', async () => {
    for (const data of [new FormData(), form(''), form()]) {
      if (data.get('email')) data.set('email', new File(['x'], 'email.txt'))
      expect(await subscribeToNewsletter({ state: 'idle' }, data)).toEqual({
        state: 'error',
        error: 'Bitte die E-Mail-Adresse eintragen.',
      })
    }
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('does not send a request without an API key', async () => {
    vi.stubEnv('MAIL_CHIMP_API_KEY', '')
    expect(
      await subscribeToNewsletter({ state: 'idle' }, form())
    ).toMatchObject({
      state: 'error',
    })
    expect(mockFetch).not.toHaveBeenCalled()
  })

  for (const status of [302, 400, 500]) {
    it(`handles HTTP ${status} without reporting success`, async () => {
      mockFetch.mockResolvedValue(
        new Response(JSON.stringify({ status: 'subscribed' }), { status })
      )
      expect(
        await subscribeToNewsletter({ state: 'idle' }, form())
      ).toMatchObject({
        state: 'error',
      })
    })
  }

  it('requires a subscribed status from Mailchimp', async () => {
    mockFetch.mockResolvedValue(
      new Response(JSON.stringify({ status: 'unsubscribed' }))
    )
    expect(
      await subscribeToNewsletter({ state: 'idle' }, form())
    ).toMatchObject({
      state: 'error',
    })
  })

  it('handles network errors and timeouts', async () => {
    mockFetch.mockRejectedValue(new TypeError('fetch failed'))
    expect(
      await subscribeToNewsletter({ state: 'idle' }, form())
    ).toMatchObject({
      state: 'error',
    })
  })

  it('handles invalid JSON responses', async () => {
    mockFetch.mockResolvedValue(new Response('invalid JSON'))
    expect(
      await subscribeToNewsletter({ state: 'idle' }, form())
    ).toMatchObject({
      state: 'error',
    })
  })
})
