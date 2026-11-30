import { PortableText, PortableTextComponents } from '@portabletext/react'
import Link from 'next/link'
import { PortableText as PortableTextType } from '@/domain/types'
import { portableTextLinkTarget } from '@/utils/portable-text-link-target'
import SanityImage from './sanity-image'
import Underline from './ui/underline'
import UnderlineForLink from './ui/underline-for-link'

export default function BlogPortableText(props: {
  content: PortableTextType
  className?: string
  Code: React.ComponentType<{ lang?: string; children: React.ReactNode }>
}) {
  const { content, className, Code } = props
  const components: PortableTextComponents = {
    types: {
      img: ({ value }) => (
        <img src={value.asset.src} alt={value.asset.alt ?? ''} />
      ),
      __block: ({ value }) => (
        <SanityImage image={value.block} size="content" />
      ),
      imageWithAlt: (props: {
        value: {
          asset: { _ref: string; _type: 'reference' }
          _type: 'imageWithAlt'
          alt: string
          _key: string
        }
      }) => {
        return <SanityImage image={props.value} size="content" />
      },
      code: (props: {
        value: { _key: string; code: string; _type: 'code'; language: string }
      }) => {
        return <Code lang={props.value.language}>{props.value.code}</Code>
      },
    },
    marks: {
      // Ex. 1: custom renderer for the em / italics decorator
      underline: ({ children }) => (
        <Underline className={className}>{children}</Underline>
      ),
      link: ({ value, children }) => {
        const href = value?.href
        const target = portableTextLinkTarget(href)
        if (href?.startsWith('http'))
          return (
            <a href={href} target={target} rel="noindex nofollow">
              <UnderlineForLink>{children}</UnderlineForLink>
            </a>
          )
        return (
          <Link href={href}>
            <UnderlineForLink>{children}</UnderlineForLink>
          </Link>
        )
      },
    },
  }

  return <PortableText value={content} components={components} />
}
