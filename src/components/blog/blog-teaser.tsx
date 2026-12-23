import Link from 'next/link'
import SanityImage from '@/components/sanity-image'
import { Card } from '@/components/ui/card'
import { CmsBlog } from '@/domain/types'
import { cn } from '@/utils/cn'
import UnderlineForLink from '../ui/underline-for-link'

export function BlogTeaser(props: {
  slug: string
  post: CmsBlog
  intent: 'dark' | 'light'
  parentSlug: 'blog' | 'apptiva-lernt'
  className?: string
  imageSizes?: string
}) {
  const { slug, post } = props
  return (
    <Card
      key={slug}
      intent={props.intent}
      padding="none"
      className={cn('flex h-full flex-col', props.className)}
    >
      <div className="">
        {post.kind === 'cms' && post.image && (
          <SanityImage
            className="aspect-video object-cover"
            image={post.image}
            sizes={props.imageSizes}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col items-start gap-4 p-6 md:p-9">
        <p
          className="text-xl font-bold leading-5"
          dangerouslySetInnerHTML={{ __html: post.title }}
        />
        <p className="line-clamp-5 leading-tight">{post.description}</p>
        <Link
          className="-mb-2 -mt-4 self-end py-2 font-bold"
          href={`/${props.parentSlug}/${slug}`}
        >
          <UnderlineForLink>Zum Artikel&ensp;→</UnderlineForLink>
        </Link>
      </div>
    </Card>
  )
}
