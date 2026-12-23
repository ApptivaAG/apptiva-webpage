import { hasTag } from '@/domain/blog/mappers'
import { CmsBlog } from '@/domain/types'
import { BlogTeaser } from './blog-teaser'

export default function BlogList(props: {
  posts: CmsBlog[]
  show: 'blog' | 'apptiva-lernt'
}) {
  const sortedFilteredPosts = props.posts
    .filter(hasTag(props.show))
    .toSorted(
      (a, b) =>
        new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
    )

  return (
    <ul className="grid grid-cols-1 gap-4 py-8 md:py-16 lg:grid-cols-3">
      {sortedFilteredPosts.map((post, index) => (
        <li key={post.slug} className="first:lg:col-span-full">
          <BlogTeaser
            slug={post.slug}
            post={post}
            intent="light"
            parentSlug={props.show}
            imageSizes={
              index === 0
                ? '(min-width: 1024px) min(1024px, 100vw), 100vw'
                : '(min-width: 1024px) min(33.333vw, 448px), 100vw'
            }
          />
        </li>
      ))}
    </ul>
  )
}
