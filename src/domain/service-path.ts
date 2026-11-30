import type { ServicesQueryData } from '@/sanity/lib/queries'

export function buildServicePath(
  slug?: string,
  subPageOf?: ServicesQueryData[number]['subPageOf']
): string | undefined {
  if (subPageOf) {
    return buildServicePath(`${subPageOf.slug}/${slug}`, subPageOf.subPageOf)
  }
  return slug
}

export function buildServiceUrl(
  slug?: string,
  subPageOf?: ServicesQueryData[number]['subPageOf']
): `/${string}` {
  const path = buildServicePath(slug, subPageOf)
  return `/angebot/${path}`
}
