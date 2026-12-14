import React from 'react'
import Module from '@/components/module'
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
