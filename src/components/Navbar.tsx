'use client'

import Image from 'next/image'
import NextLink from 'next/link'
import ChatInput from './chat-input'
import chatbotsIcon from './chatbots.svg'
import developmentIcon from './development.svg'
import wissenIcon from './icon-wissen.svg'
import apptivaLogo from './logo.svg'
import MainNav from './main-nav'
import MobileNav from './mobile-nav'

export type NavbarCTALink = {
  type: 'cta-link'
  title: string
  href: string
  text: string
}

export type NavbarItemSimpleLink = {
  type: 'link'
  title: string
  href: string
}
export type NavbarItemLinkWithMedia = {
  type: 'media-link'
  title: string
  href: string
  text: string
  icon: any
}
export type NavbarItemSubMenu = {
  type: 'sub-menu'
  title: string
  items: NavbarItemSimpleLink[]
}
export type NavbarItemLink =
  | NavbarItemSimpleLink
  | NavbarItemLinkWithMedia
  | NavbarCTALink

export type NavbarItemMenu = {
  type: 'menu'
  title: string
  items: (NavbarItemLink | NavbarItemSubMenu)[]
}

type NavbarItem = NavbarItemLink | NavbarItemMenu
export const navbarData: NavbarItem[] = [
  {
    title: 'KI-Chatbot',
    type: 'menu',
    items: [
      {
        title: 'Unternehmens-Chatbot',
        text: 'Schweizer KI-Chatbot mit Branchenverständnis',
        href: '/angebot/chatbots',
        icon: chatbotsIcon,
        type: 'media-link',
      },
      {
        title: 'Übersicht',
        href: '/angebot/chatbots',
        type: 'link',
      },
      {
        title: 'Funktionen & Möglichkeiten',
        href: '/angebot/chatbots/funktionen',
        type: 'link',
      },
      {
        title: 'Integrationen',
        href: '/angebot/chatbots/integrationen',
        type: 'link',
      },
      {
        title: 'Sicherheit & Datenschutz',
        href: '/angebot/chatbots/sicherheit-und-datenschutz',
        type: 'link',
      },
      {
        title: 'Branchen',
        type: 'sub-menu',
        items: [
          {
            title: 'Verwaltung & Public Sector',
            href: '/angebot/chatbots/verwaltung',
            type: 'link',
          },
          {
            title: 'Gesundheitswesen',
            href: '/angebot/chatbots/gesundheitswesen',
            type: 'link',
          },
          {
            title: 'Bildungswesen',
            href: '/angebot/chatbots/bildungswesen',
            type: 'link',
          },
        ],
      },
      {
        title: 'Referenzen',
        href: '/projekte/chatbots',
        type: 'link',
      },
      {
        title: 'Kostenlose Demo buchen',
        text: 'Kostenlose Demo buchen',
        href: '/angebot/chatbots/demo-vereinbaren',
        type: 'cta-link',
      },
    ],
  },
  {
    title: 'Business-KI & Apps',
    type: 'menu',
    items: [
      {
        title: 'Individuelle\nSoftware\u00ADentwicklung',
        text: 'Gemeinsam optimieren wir dein Unternehmen mit KI und Apps.',
        href: '/angebot/development',
        icon: developmentIcon,
        type: 'media-link',
      },
      {
        title: 'Angebot',
        href: '/angebot/development',
        type: 'link',
      },
      {
        title: 'KI-Agenten',
        href: '/angebot/development/ki-agenten',
        type: 'link',
      },
      {
        title: 'KI-Integration',
        href: '/angebot/development/ki-integration',
        type: 'link',
      },
      {
        title: 'Web- und App-Entwicklung',
        href: '/angebot/development/web-app-entwicklung',
        type: 'link',
      },
      {
        title: 'Referenzen',
        href: '/projekte/development',
        type: 'link',
      },
    ],
  },

  { title: 'Über uns', href: '/ueber-uns', type: 'link' },
  {
    title: 'Wissen',
    type: 'menu',
    items: [
      // Blog, Apptiva lernt, Glossar, Workshops
      {
        title: 'Wissen',
        text: 'Know-how wird bei uns gross geschrieben.',
        href: '/wissen',
        icon: wissenIcon,
        type: 'media-link',
      },
      {
        title: 'Blog',
        href: '/blog',
        type: 'link',
      },
      {
        title: 'Apptiva Lernt',
        href: '/apptiva-lernt',
        type: 'link',
      },
      {
        title: 'Media',
        href: '/media',
        type: 'link',
      },
      {
        title: 'Glossar',
        href: '/glossar',
        type: 'link',
      },
    ],
  },
]

const Navbar = () => (
  <div className="fixed z-50 w-full p-2 sm:p-3 lg:p-4">
    <div className="flex items-center justify-between rounded-md bg-primary/80 px-4 py-3 text-base-white backdrop-blur-[6px] sm:px-6 sm:py-4 lg:px-8 lg:py-6">
      <NextLink href={'/'} className="-my-3 py-3">
        <Image
          priority
          src={apptivaLogo}
          alt="Apptiva Logo"
          className="w-28 sm:w-32"
        />
      </NextLink>

      <MainNav />
      <MobileNav />
      <div className="max-2xl:hidden">
        <ChatInput mode="inline-input" origin="navbar" size="sm" />
      </div>
    </div>
  </div>
)

export default Navbar
