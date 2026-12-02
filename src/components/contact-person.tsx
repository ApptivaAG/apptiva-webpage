import Image from 'next/image'
import Link from 'next/link'
import { Image as SanityImage } from 'next-sanity/image'
import { PortableText } from '@/domain/types'
import { urlForImage } from '@/sanity/lib/image'
import { PersonData } from '@/sanity/lib/queries'
import { cn } from '@/utils/cn'
import ChatInput from './chat-input'
import Heading from './heading'
import LogoIcon from './logo-icon.svg'
import Section from './section'
import StyledPortableText from './styled-portable-text'
import Button from './ui/button'
import UnderlineForLink from './ui/underline-for-link'

export default function ContactPerson(props: {
  person: PersonData | null
  content: PortableText | undefined
}) {
  return (
    <>
      <Section intent="lightGray" level="tight">
        <div className="content">
          <div className="flex flex-col gap-4 lg:gap-8">
            <Heading size={3} level={3}>
              Noch Fragen?
            </Heading>
            <ChatInput
              mode="inline-input"
              origin="contact-person"
              variant="blue"
            />
          </div>
        </div>
      </Section>
      <section
        className={cn(
          'contact-person full bg-primary pb-8 pt-12 text-base-white md:py-36'
        )}
      >
        {props.person ? (
          <div className="content middle-grid gap-y-8">
            <div className="relative col-left size-[20rem] max-lg:m-auto md:size-[26rem]">
              <Image
                src={LogoIcon}
                alt="Apptiva Logo Icon"
                className="absolute inset-y-0 size-[20rem] object-cover md:size-[26rem]"
              />
              {props.person.imageWithoutBackground?.asset && (
                <SanityImage
                  src={urlForImage(props.person.imageWithoutBackground).url()}
                  alt="Kontakt"
                  className="absolute left-7 top-[-2.7rem] h-[21rem] w-[16.5rem] rounded-b-[2.1rem] object-cover md:left-9 md:top-[-3.25rem] md:h-[27rem] md:w-[21.5rem] md:rounded-b-[2.75rem]"
                  sizes="360px"
                  width={360}
                  height={360}
                />
              )}
            </div>
            <div className="col-right flex flex-col items-start justify-center gap-3">
              {props.content && (
                <StyledPortableText content={props.content} className="py-0" />
              )}
              <Link href={'/kontakt/'} className="mb-2 mt-8 md:mt-16">
                <Button intent="secondary" element="div">
                  Kontakt aufnehmen
                </Button>
              </Link>
              <p>
                <Link href={`mailto:${props.person.contact?.mail}`}>
                  <UnderlineForLink>
                    {props.person.contact?.mail}
                  </UnderlineForLink>
                </Link>
              </p>
              <p>
                <Link href="tel:+41413222626">
                  <UnderlineForLink>041 322 26 26</UnderlineForLink>
                </Link>
              </p>
            </div>
          </div>
        ) : (
          <p>no person found</p>
        )}
      </section>
    </>
  )
}
