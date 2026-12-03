import React from 'react'
import Heading from '@/components/heading'
import Module from '@/components/module'
import Section from '@/components/section'
import type { ModuleData } from '@/sanity/lib/queries'
import { PageHeader } from '../../../components/page-header'
import { AboutPageQueryData } from './types'

export default function About(props: {
  data: AboutPageQueryData
  customers: React.ReactNode
  testimonials: React.ReactNode
  partners: React.ReactNode
}) {
  return (
    <>
      <PageHeader
        title={props.data.header?.title}
        lead={props.data.header?.lead}
        trustElements={props.data.header?.trustElements}
        links={[{ name: 'Über uns', href: '/ueber-uns' }]}
      ></PageHeader>

      <Section id="mitarbeiterhand" intent="light">
        <div className="content">
          <Heading level={2} size={3} className="col-left">
            100 % in Mitarbeiterhand
          </Heading>
          <div className="col-right max-w-2xl max-lg:mt-4">
            <p>
              Apptiva gehört zu 100 % unseren Mitarbeitenden. Wir sind
              unabhängig: Es gibt keine externen Investoren, und wir gehören
              keiner Unternehmensgruppe oder Holding an.
            </p>
          </div>
        </div>
      </Section>

      {props.data.modules?.map((module: ModuleData) => (
        <Module
          key={module._key}
          module={module}
          customers={props.customers}
          testimonials={props.testimonials}
          partners={props.partners}
        />
      ))}
    </>
  )
}
