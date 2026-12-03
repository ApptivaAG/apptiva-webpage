import { render, screen, within } from '@testing-library/react'
import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import About from './about'
import type { AboutPageQueryData } from './types'

vi.mock('@/components/page-header', () => ({
  PageHeader: (props: {
    title?: React.ReactNode
    lead?: React.ReactNode
    links?: { name: string; href?: string }[]
    trustElements?: string[]
  }) => (
    <header data-testid="page-header">
      <h1>{props.title}</h1>
      <p>{props.lead}</p>
      {props.trustElements?.map((element) => (
        <span key={element}>{element}</span>
      ))}
      {props.links?.map((link) => (
        <a key={link.name} href={link.href}>
          {link.name}
        </a>
      ))}
    </header>
  ),
}))

vi.mock('@/components/module', () => ({
  default: (props: {
    module: { _key: string }
    customers: React.ReactNode
    testimonials: React.ReactNode
    partners: React.ReactNode
  }) => (
    <div data-testid="cms-module" data-module-key={props.module._key}>
      {props.customers}
      {props.testimonials}
      {props.partners}
    </div>
  ),
}))

const ownershipStatement =
  'Apptiva gehört zu 100 % unseren Mitarbeitenden. Wir sind unabhängig: Es gibt keine externen Investoren, und wir gehören keiner Unternehmensgruppe oder Holding an.'

function makeData(modules: { _key: string }[]): AboutPageQueryData {
  return {
    header: {
      title: 'Über Apptiva',
      lead: 'Ein unabhängiges Unternehmen',
      trustElements: ['Seit 2015'],
    },
    modules,
  } as unknown as AboutPageQueryData
}

describe('About', () => {
  it('shows the complete ownership statement when there are no CMS modules', () => {
    render(
      <About
        data={makeData([])}
        customers={null}
        testimonials={null}
        partners={null}
      />
    )

    expect(
      screen.getByRole('heading', { name: '100 % in Mitarbeiterhand' })
    ).toBeInTheDocument()
    expect(screen.getByText(ownershipStatement)).toBeInTheDocument()
  })

  it('preserves the CMS header and module content after the ownership section', () => {
    render(
      <About
        data={makeData([{ _key: 'module-1' }, { _key: 'module-2' }])}
        customers={<span>Customer content</span>}
        testimonials={<span>Testimonial content</span>}
        partners={<span>Partner content</span>}
      />
    )

    expect(
      screen.getByRole('heading', { name: 'Über Apptiva' })
    ).toBeInTheDocument()
    expect(screen.getByText('Ein unabhängiges Unternehmen')).toBeInTheDocument()
    expect(screen.getByText('Seit 2015')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Über uns' })).toHaveAttribute(
      'href',
      '/ueber-uns'
    )

    const ownershipSection = screen
      .getByRole('heading', { name: '100 % in Mitarbeiterhand' })
      .closest('section')!
    const modules = screen.getAllByTestId('cms-module')
    expect(
      modules.map((module) => module.getAttribute('data-module-key'))
    ).toEqual(['module-1', 'module-2'])
    expect(
      ownershipSection.compareDocumentPosition(modules[0]) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(within(modules[0]).getByText('Customer content')).toBeInTheDocument()
    expect(
      within(modules[0]).getByText('Testimonial content')
    ).toBeInTheDocument()
    expect(within(modules[0]).getByText('Partner content')).toBeInTheDocument()
  })
})
