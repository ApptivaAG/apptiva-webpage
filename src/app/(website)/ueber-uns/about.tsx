'use client'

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

const defaultMax = Math.exp(6) / 12
const buffer = (max: number) => Math.floor(Math.random() * max) + 3 + 'rem'
const randomMargin = (factor = 1) =>
  buffer(16 * factor) + ' 0 0 ' + buffer(12 * factor)

const getPosition = (index: number) => {
  switch (index) {
    case 0:
      return { top: '10rem', left: '2rem' }
    case 1:
      return { top: '10rem', left: '2rem' }
    case 2:
      return { top: '10rem', left: '2rem' }
    case 3:
      return { top: '10rem', left: '2rem' }
    case 4:
      return { top: '10rem', left: '2rem' }
    case 5:
      return { top: '10rem', left: '2rem' }
    case 6:
      return { top: '10rem', left: '2rem' }
    case 7:
      return { top: '10rem', left: '2rem' }
    case 8:
      return { top: '10rem', left: '2rem' }
    case 9:
      return { top: '10rem', left: '2rem' }
    case 10:
      return { top: '10rem', left: '2rem' }
  }
}
