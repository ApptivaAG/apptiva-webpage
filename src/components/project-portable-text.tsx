import { PortableText, PortableTextComponents } from '@portabletext/react'
import Link from 'next/link'
import { FaQuoteLeft } from 'react-icons/fa'
import { PortableText as PortableTextType } from '@/domain/types'
import { portableTextLinkTarget } from '@/utils/portable-text-link-target'
import SanityImage from './sanity-image'
import Button from './ui/button'
import Underline from './ui/underline'
import UnderlineForLink from './ui/underline-for-link'

const ProjectPortableText = ({
  content,
  className = '',
}: {
  content: PortableTextType
  className?: string
}) => {
  const components: PortableTextComponents = {
    block: {
      blockquote: ({ value, children }) => {
        const spans = (value.children ?? []) as Array<{
          text?: string
          marks?: string[]
        }>
        const last = spans.at(-1)
        if (
          !last ||
          spans.length < 2 ||
          !last.marks?.includes('em') ||
          !last.text?.trim()
        )
          return <blockquote>{children}</blockquote>

        const quote = spans
          .slice(0, -1)
          .map((span) => span.text ?? '')
          .join('')
          .trim()
        const [name, ...role] = last.text.split(',')

        return (
          <figure className="not-prose my-10 flex items-start gap-4 rounded-lg bg-primary p-6 text-base-white md:gap-8 md:p-10">
            <div
              aria-hidden
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary md:size-20"
            >
              <FaQuoteLeft className="text-xl text-primary md:text-3xl" />
            </div>
            <div className="min-w-0">
              <blockquote className="text-xl font-bold leading-snug md:text-2xl">
                {quote}
              </blockquote>
              <figcaption className="mt-6 md:mt-8">
                <span className="block font-bold">{name.trim()}</span>
                {role.length > 0 && (
                  <span className="block text-base-white/70">
                    {role.join(',').trim()}
                  </span>
                )}
              </figcaption>
            </div>
          </figure>
        )
      },
    },
    types: {
      image: ({ value }) => {
        return (
          <SanityImage
            image={value}
            size="content"
            className="rounded-lg border border-primary/15"
          />
        )
      },
      cta: (props: {
        value: {
          name: string
          href: string
          _type: 'link'
          _key: string
        }
      }) => {
        return (
          <div className="py-4 md:py-8">
            <Link href={props.value?.href}>
              <Button intent="secondary">{props.value?.name}</Button>
            </Link>
          </div>
        )
      },
    },
    marks: {
      // Ex. 1: custom renderer for the em / italics decorator
      underline: ({ children }) => (
        <Underline className={className}>{children}</Underline>
      ),
      link: ({ value, children }) => {
        const href = value?.href
        if (!href) return children
        const target = portableTextLinkTarget(href)
        if (href.startsWith('http'))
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

export default ProjectPortableText
