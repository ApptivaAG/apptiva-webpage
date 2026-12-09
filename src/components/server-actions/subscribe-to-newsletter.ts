'use server'

type FormState =
  | {
      state: 'idle'
    }
  | {
      state: 'success'
      email: string
      name?: string
    }
  | {
      state: 'error'
      error: string
    }

export async function subscribeToNewsletter(
  currentState: FormState,
  formData: FormData
): Promise<FormState> {
  const email = formData.get('email')
  const nameField = formData.get('name')
  const name = typeof nameField === 'string' ? nameField : undefined

  if (typeof email !== 'string' || !email) {
    return {
      state: 'error',
      error: 'Bitte die E-Mail-Adresse eintragen.',
    } as const
  }

  const additionalFields = name
    ? {
        merge_fields: {
          FNAME: name,
        },
      }
    : {}

  try {
    const apiKey = process.env.MAIL_CHIMP_API_KEY
    if (!apiKey) throw new Error('Mailchimp API key is not configured')

    const response = await fetch(
      `https://us13.api.mailchimp.com/3.0/lists/9612e94e98/members/${encodeURIComponent(email)}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Basic ${Buffer.from(`apikey:${apiKey}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email_address: email,
          status_if_new: 'subscribed',
          ...additionalFields,
        }),
        // Never forward the API key to a redirect target.
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(10_000),
      }
    )

    if (!response.ok) {
      throw new Error(`Mailchimp request failed with status ${response.status}`)
    }

    const member = await response.json()
    if (member.status === 'subscribed') {
      return { state: 'success', email, name } as const
    }

    console.error('Mailchimp did not subscribe the newsletter member')
  } catch (error) {
    console.error('Error subscribing to newsletter: ', error)
  }

  return {
    state: 'error',
    error: 'Leider ist ein Fehler aufgetreten. Versuche es später wieder.',
  } as const
}
