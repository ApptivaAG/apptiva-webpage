import type { Metadata } from 'next'
import Link from 'next/link'
import type { IconType } from 'react-icons'
import {
  PiArrowUpRight,
  PiBookOpen,
  PiBriefcase,
  PiBuildings,
  PiChatsCircle,
  PiGraduationCap,
  PiNotePencil,
  PiScales,
  PiUsers,
} from 'react-icons/pi'
import Heading from '@/components/heading'
import { PageHeader } from '@/components/page-header'
import Section from '@/components/section'
import {
  getSitePages,
  type SitePage,
  sitePageGroups,
} from '@/domain/site-pages'
import { cn } from '@/utils/cn'

const url = '/seitenuebersicht'
const title = 'Seitenübersicht: Angebote, Projekte & Wissen'
const description =
  'Alle Seiten von Apptiva im Überblick: Finde Angebote zu Chatbots, Business-KI und Softwareentwicklung sowie Projekte, Fachwissen und Kontakt.'

const headline = 'Alles von Apptiva auf einen Blick'
const lead =
  'Von Chatbots über Business-KI und Softwareentwicklung bis zu Referenzprojekten und Fachwissen: Finde in wenigen Sekunden die Seite, die zu deiner Frage passt.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url },
}

const groupInfo: Record<
  string,
  { icon: IconType; description: string; pageDescription: string }
> = {
  apptiva: {
    icon: PiBuildings,
    description:
      'Alles rund um unser Unternehmen: wer wir sind, wie du uns erreichst und wo du Pressematerial findest.',
    pageDescription: 'Informationen zu Apptiva.',
  },
  angebot: {
    icon: PiBriefcase,
    description:
      'Unsere Dienstleistungen von Chatbots bis Softwareentwicklung, mit Details dazu, wie wir dich unterstützen.',
    pageDescription:
      'Details zu diesem Angebot und wie wir dich dabei unterstützen.',
  },
  projekte: {
    icon: PiChatsCircle,
    description:
      'Umgesetzte Projekte aus der Praxis, damit du siehst, wie unsere Lösungen bei Kunden im Einsatz sind.',
    pageDescription:
      'Ein Einblick in dieses Projekt: Ausgangslage, Umsetzung und Ergebnis.',
  },
  wissen: {
    icon: PiBookOpen,
    description:
      'Antworten auf häufige Fragen und Hintergrundwissen, um dich schnell zu orientieren.',
    pageDescription: 'Wissen und Antworten zu diesem Thema.',
  },
  blog: {
    icon: PiNotePencil,
    description:
      'Artikel zu Digitalisierung, KI und Softwareentwicklung aus unserem Arbeitsalltag.',
    pageDescription: 'Ein Blogartikel zum Nachlesen.',
  },
  'apptiva-lernt': {
    icon: PiGraduationCap,
    description:
      'Unsere Lernberichte: Was wir ausprobiert haben, was funktioniert hat und was wir daraus mitnehmen.',
    pageDescription: 'Ein Lernbericht mit unseren Erkenntnissen.',
  },
  glossar: {
    icon: PiBookOpen,
    description:
      'Fachbegriffe verständlich erklärt, von A wie API bis Z wie Zero-Shot.',
    pageDescription: 'Eine kurze, verständliche Erklärung dieses Begriffs.',
  },
  autoren: {
    icon: PiUsers,
    description:
      'Die Menschen hinter unseren Beiträgen mit ihrem Hintergrund und ihren Artikeln.',
    pageDescription: 'Profil und Beiträge dieser Person.',
  },
  rechtliches: {
    icon: PiScales,
    description:
      'Rechtliche Angaben, Datenschutz und Einstellungen zu deiner Privatsphäre.',
    pageDescription: 'Rechtliche Informationen.',
  },
}

const surface = 'bg-[color-mix(in_srgb,rgb(var(--primary))_5%,white)]'

const hiddenGroups: string[] = ['blog', 'apptiva-lernt']

const pageDescriptions: Record<string, string> = {
  '/': 'Die Startseite: unser Angebot, Referenzen und Kundenstimmen im Überblick.',
  '/ueber-uns': 'Lerne das Team hinter Apptiva und unsere Arbeitsweise kennen.',
  '/kontakt': 'Schreib uns oder vereinbare ein unverbindliches Gespräch.',
  '/media': 'Logos, Bilder und Pressematerial zum Herunterladen.',
  '/angebot': 'Unsere Dienstleistungen im Überblick.',
  '/angebot/chatbots/demo-vereinbaren':
    'Erlebe einen Chatbot live und vereinbare eine persönliche Demo.',
  '/forumsangebot': 'Unser Angebot für Foren und Community-Plattformen.',
  '/projekte': 'Alle Projekte auf einen Blick, nach Themen sortiert.',
  '/projekte/chatbots': 'Chatbot-Projekte aus der Praxis.',
  '/projekte/development': 'Projekte aus der Softwareentwicklung.',
  '/wissen': 'Der Einstieg in unsere Wissensinhalte.',
  '/faq': 'Antworten auf die Fragen, die uns am häufigsten gestellt werden.',
  '/blog': 'Alle Artikel aus unserem Blog.',
  '/apptiva-lernt': 'Alle Lernberichte aus unserem Alltag.',
  '/glossar': 'Alle Fachbegriffe von A bis Z.',
  '/impressum': 'Anbieterangaben und Kontaktdaten.',
  '/datenschutzerklaerung': 'Wie wir mit deinen Daten umgehen.',
  '/tracking': 'Schliesse deinen Besuch von der Analyse aus.',
}

function describe(sitePage: SitePage) {
  return (
    pageDescriptions[sitePage.path] ??
    sitePage.description ??
    groupInfo[sitePage.group]?.pageDescription
  )
}

export default async function SitePagesOverview() {
  const pages = (await getSitePages()).filter(
    (sitePage) => sitePage.path !== url
  )

  const renderGroup = (groupId: string, className?: string) => {
    const group = sitePageGroups.find((g) => g.id === groupId)
    if (!group) return null
    const groupPages = pages
      .filter((sitePage) => sitePage.group === group.id)
      .sort(
        (a, b) =>
          a.title.localeCompare(b.title, 'de-CH') ||
          a.path.localeCompare(b.path)
      )
    if (groupPages.length === 0) return null

    const info = groupInfo[group.id]
    const Icon = info?.icon

    return (
      <section
        key={group.id}
        className={cn(
          surface,
          'overflow-clip rounded-lg px-6 pb-6 pt-5 md:px-10 md:pb-10 md:pt-7',
          className
        )}
      >
        <div className="sticky top-[5rem] z-[5] h-0">
          <div
            aria-hidden="true"
            className={cn(surface, '-mx-6 h-14 md:-mx-10')}
          />
        </div>
        <div
          className={cn(
            surface,
            'sticky top-[8.5rem] z-10 -mx-6 mb-2 flex items-center gap-4 px-6 py-3 md:-mx-10 md:px-10'
          )}
        >
          {Icon && (
            <span
              aria-hidden="true"
              className="bg-primary text-base-white flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
            >
              <Icon size={26} />
            </span>
          )}
          <Heading level={2} size={4}>
            {group.title}
          </Heading>
        </div>
        {info && <p className="pb-4 text-primary/80">{info.description}</p>}
        <ul className="divide-y divide-primary/15">
          {groupPages.map((sitePage) => (
            <li key={sitePage.path} className="break-words">
              <Link
                href={sitePage.path}
                className="group hover:bg-base-white/70 -mx-3 flex items-start justify-between gap-3 rounded-lg px-3 py-3 transition-colors"
              >
                <span>
                  <span className="text-primary block font-semibold">
                    {sitePage.title}
                  </span>
                  <span className="line-clamp-2 block text-sm text-primary/80">
                    {describe(sitePage)}
                  </span>
                </span>
                <PiArrowUpRight
                  aria-hidden="true"
                  className="text-primary mt-1 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const weight = (id: string) =>
    2 + pages.filter((sitePage) => sitePage.group === id).length
  const columns: string[][] = [['angebot', 'wissen'], ['projekte']]
  const loads = columns.map((ids) =>
    ids.reduce((sum, id) => sum + weight(id), 0)
  )
  for (const { id } of sitePageGroups) {
    if (
      ['apptiva', 'angebot', 'wissen', 'projekte'].includes(id) ||
      hiddenGroups.includes(id)
    )
      continue
    const target = loads[0] <= loads[1] ? 0 : 1
    columns[target].push(id)
    loads[target] += weight(id)
  }

  return (
    <>
      <PageHeader
        title={headline}
        lead={lead}
        links={[{ name: 'Alle Seiten', href: url }]}
      />
      <Section>
        <div className="content space-y-8">
          {renderGroup('apptiva')}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
            {columns.map((ids) => (
              <div key={ids[0]} className="space-y-8">
                {ids.map((id) => renderGroup(id))}
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  )
}
