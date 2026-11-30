import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import About from './about'
import type { AboutPageQueryData } from './types'

vi.mock('@/components/module', () => ({
  default: ({
    module,
    customers,
    testimonials,
    partners,
  }: {
    module: { _key: string }
    customers: React.ReactNode
    testimonials: React.ReactNode
    partners: React.ReactNode
  }) => (
    <div data-testid={`module-${module._key}`}>
      {customers}
      {testimonials}
      {partners}
    </div>
  ),
}))

vi.mock('../../../components/page-header', () => ({
  PageHeader: ({
    title,
    lead,
    trustElements,
    links,
  }: {
    title?: React.ReactNode
    lead?: string
    trustElements?: string[]
    links: { name: string; href?: string }[]
  }) => (
    <header data-testid="page-header">
      <h1>{title}</h1>
      <p>{lead}</p>
      {trustElements?.map((element) => (
        <span key={element}>{element}</span>
      ))}
      {links.map((link) => (
        <span key={link.name}>{link.name}</span>
      ))}
    </header>
  ),
}))

const pageData = (
  overrides: Partial<AboutPageQueryData> = {}
): AboutPageQueryData =>
  ({
    _id: 'about-page',
    slug: { current: 'ueber-uns' },
    header: {
      title: 'Über Apptiva',
      lead: 'Das sind wir.',
      trustElements: ['Seit 2015'],
    },
    modules: [],
    ...overrides,
  }) as AboutPageQueryData

describe('About', () => {
  it('renders the employee ownership statement even without CMS modules', () => {
    render(
      <About
        data={pageData()}
        customers={null}
        testimonials={null}
        partners={null}
      />
    )

    expect(
      screen.getByRole('heading', { name: '100 % in Mitarbeiterhand' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Apptiva gehört zu 100 % unseren Mitarbeitenden. Wir sind unabhängig: Es gibt keine externen Investoren, und wir gehören keiner Unternehmensgruppe oder Holding an.'
      )
    ).toBeInTheDocument()
  })

  it('preserves the CMS header and module slots after the ownership section', () => {
    render(
      <About
        data={pageData({
          modules: [
            { _key: 'first-module' },
            { _key: 'second-module' },
          ] as NonNullable<AboutPageQueryData['modules']>,
        })}
        customers={<span>Customer slot</span>}
        testimonials={<span>Testimonial slot</span>}
        partners={<span>Partner slot</span>}
      />
    )

    expect(
      screen.getByRole('heading', { name: 'Über Apptiva' })
    ).toBeInTheDocument()
    expect(screen.getByText('Das sind wir.')).toBeInTheDocument()
    expect(screen.getByText('Seit 2015')).toBeInTheDocument()

    const firstModule = screen.getByTestId('module-first-module')
    const secondModule = screen.getByTestId('module-second-module')
    const ownershipSection = document.querySelector('#mitarbeiterhand')
    expect(ownershipSection).not.toBeNull()
    expect(
      ownershipSection!.compareDocumentPosition(firstModule) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(
      firstModule.compareDocumentPosition(secondModule) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    for (const module of [firstModule, secondModule]) {
      expect(module).toHaveTextContent('Customer slot')
      expect(module).toHaveTextContent('Testimonial slot')
      expect(module).toHaveTextContent('Partner slot')
    }
  })
})
