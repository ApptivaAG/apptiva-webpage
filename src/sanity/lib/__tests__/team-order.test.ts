import { evaluate, parse } from 'groq-js'
import { describe, expect, it } from 'vitest'
import {
  aboutPageQuery,
  ContentAuthors,
  Persons,
  TeamPersons,
} from '../queries'

const person = (id: string, extra: Record<string, unknown> = {}) => ({
  _id: id,
  _type: 'person',
  personName: id,
  active: true,
  ...extra,
})

async function run(query: string, dataset: Record<string, unknown>[]) {
  return (await evaluate(parse(query), { dataset })).get()
}

describe('editorial team order', () => {
  it('honors rank ahead of contact details and excludes inactive people', async () => {
    const dataset = [
      person('a', {
        orderRank: '0|10000o:',
        contact: { mail: 'a@example.com' },
      }),
      person('b', { orderRank: '0|100008:' }),
      person('inactive', { active: false, orderRank: '0|100000:' }),
    ]
    const result = await run(TeamPersons.query, dataset)
    expect(
      result.map((entry: { personName: string }) => entry.personName)
    ).toEqual(['b', 'a'])
    const contactPeople = await run(Persons.query, dataset)
    expect(
      contactPeople.map((entry: { personName: string }) => entry.personName)
    ).toEqual(['a', 'b'])
  })

  it('uses IDs for rank ties and puts unranked imports last', async () => {
    const dataset = [
      person('b', { orderRank: '0|100008:' }),
      person('a', { orderRank: '0|100008:' }),
      person('unranked'),
    ]
    const result = await run(TeamPersons.query, dataset)
    expect(
      result.map((entry: { personName: string }) => entry.personName)
    ).toEqual(['a', 'b', 'unranked'])
  })

  it('keeps the legacy visible sequence until initialization', async () => {
    const result = await run(TeamPersons.query, [
      person('a'),
      person('b', { contact: {} }),
      person('c', { contact: {} }),
    ])
    expect(
      result.map((entry: { personName: string }) => entry.personName)
    ).toEqual(['b', 'c', 'a'])
  })

  it('reactivates an existing person in their retained rank position', async () => {
    const dataset = [
      person('a', { orderRank: '0|100008:' }),
      person('b', { orderRank: '0|10000o:', active: false }),
      person('c', { orderRank: '0|100014:' }),
    ]
    expect(
      (await run(TeamPersons.query, dataset)).map(
        (entry: { personName: string }) => entry.personName
      )
    ).toEqual(['a', 'c'])
    dataset[1].active = true
    expect(
      (await run(TeamPersons.query, dataset)).map(
        (entry: { personName: string }) => entry.personName
      )
    ).toEqual(['a', 'b', 'c'])
  })

  it('applies ordering only to team modules and leaves author reference order intact', async () => {
    const dataset = [
      person('a', { orderRank: '0|10000o:' }),
      person('b', { orderRank: '0|100008:' }),
      {
        _id: 'about-page',
        _type: 'about-page',
        modules: [
          { _key: 'team', type: 'team' },
          { _key: 'contact', type: 'contact' },
        ],
        authors: [
          { _type: 'reference', _ref: 'a' },
          { _type: 'reference', _ref: 'b' },
        ],
      },
    ]
    const result = await run(aboutPageQuery.query, dataset)
    expect(
      result.modules[0].persons.map(
        (entry: { personName: string }) => entry.personName
      )
    ).toEqual(['b', 'a'])
    expect(
      result.modules[1].persons.map(
        (entry: { personName: string }) => entry.personName
      )
    ).toEqual(['a', 'b'])
    const authors = await run(
      `*[_id == "about-page"][0]{"authors": ${ContentAuthors.query}}`,
      dataset
    )
    expect(
      authors.authors.map((entry: { personName: string }) => entry.personName)
    ).toEqual(['a', 'b'])
  })
})
