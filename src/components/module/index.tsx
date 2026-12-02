import { ModuleData } from '@/sanity/lib/queries'
import CalBookingModule from './cal-booking'
import Cards from './cards'
import Contact from './contact'
import Docs from './docs/docs'
import FAQs from './faqs'
import GoogleReviews from './google-reviews'
import GoogleReviewsPreview from './google-reviews-preview'
import Image from './image'
import ModulePreviewBoundary from './preview-boundary'
import Prices from './prices'
import ProjectModule from './project-module'
import Quote from './quote'
import ServiceTeaserList from './service-teaser/service-teaser-list'
import Team from './team'
import TestChatbotFree from './test-chatbot-free'
import Text from './text'

type ModuleProps = {
  module: ModuleData
  customers: React.ReactNode
  testimonials: React.ReactNode
  partners: React.ReactNode
  isDraftMode?: boolean
}

export default function Module(props: ModuleProps) {
  return props.isDraftMode ? (
    <ModulePreviewBoundary module={props.module}>
      <ModuleContent {...props} />
    </ModulePreviewBoundary>
  ) : (
    <ModuleContent {...props} />
  )
}

function ModuleContent(props: ModuleProps) {
  const { module } = props

  switch (module.type) {
    case 'cards':
      return <Cards module={module} />

    case 'customers':
      return props.customers

    case 'partners':
      return props.partners

    case 'testimonials':
      return props.testimonials

    case 'projects':
      return <ProjectModule module={module} />

    case 'faqs':
      return <FAQs module={module} />

    case 'text':
      return <Text module={module} />

    case 'contact':
      return <Contact module={module} />

    case 'prices':
      return <Prices module={module} />

    case 'quote':
      return <Quote module={module} />

    case 'teaser-servicepage':
      return <ServiceTeaserList module={module} />

    case 'test-chatbot':
      return <TestChatbotFree module={module} />

    case 'cal-booking':
      return <CalBookingModule module={module} />

    case 'image':
      // eslint-disable-next-line jsx-a11y/alt-text
      return <Image module={module} />
    case 'team':
      return <Team module={module} />

    case 'documents':
      return <Docs module={module} />

    case 'google-reviews':
      return props.isDraftMode ? (
        <GoogleReviewsPreview module={module} />
      ) : (
        <GoogleReviews module={module} />
      )

    default:
      return <div>Modultyp wählen</div>
  }
}
