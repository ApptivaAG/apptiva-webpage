import type { MetadataRoute } from 'next'
import { getSitePages } from '@/domain/site-pages'
import { rootUrl } from './env'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getSitePages()
  return pages
    .filter((page) => page.sitemap)
    .map(({ path, sitemap: sitemapFields }) => ({
      url: path === '/' ? rootUrl : `${rootUrl}${path}`,
      ...sitemapFields,
    }))
}
