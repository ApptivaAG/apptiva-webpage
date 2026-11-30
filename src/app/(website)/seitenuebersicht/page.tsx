import type { Metadata } from 'next'
import Link from 'next/link'
import Heading from '@/components/heading'
import { PageHeader } from '@/components/page-header'
import Section from '@/components/section'
import UnderlineForLink from '@/components/ui/underline-for-link'
import { getSitePages, sitePageGroups } from '@/domain/site-pages'

const url = '/seitenuebersicht'
const title = 'Alle Seiten'
const description =
  'Entdecke alle Seiten zu unseren Angeboten, Projekten und unserem Wissen auf einen Blick.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url },
}

export default async function SitePagesOverview() {
  const pages = await getSitePages()

  return (
    <>
      <PageHeader
        title={title}
        lead={description}
        links={[{ name: title, href: url }]}
      />
      <Section>
        <div className="content">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {sitePageGroups.map((group) => {
              const groupPages = pages
                .filter((sitePage) => sitePage.group === group.id)
                .sort(
                  (a, b) =>
                    a.title.localeCompare(b.title, 'de-CH') ||
                    a.path.localeCompare(b.path)
                )

              if (groupPages.length === 0) return null

              return (
                <section key={group.id}>
                  <Heading level={2} className="pb-4">
                    {group.title}
                  </Heading>
                  <ul className="space-y-2">
                    {groupPages.map((sitePage) => (
                      <li key={sitePage.path} className="break-words">
                        <Link href={sitePage.path}>
                          <UnderlineForLink>{sitePage.title}</UnderlineForLink>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </div>
      </Section>
    </>
  )
}
