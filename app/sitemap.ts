import type {MetadataRoute} from 'next'
import {sanityClient} from '@/sanity/lib/sanity'
import {getSiteUrl} from '@/lib/site-url'
import {publishedGuideFilter} from '@/lib/guides'

export const dynamic = 'force-dynamic'

type Entry = {slug: string; updatedAt: string}
const query = `*[_type == "find" && defined(slug.current)] | order(_updatedAt desc)[0...5000] {
  "slug": slug.current, "updatedAt": _updatedAt
}`

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteUrl()
  if (!origin) return []
  const staticPaths = ['/', '/freebies', '/birthday-freebies', '/deals', '/events', '/food', '/pop-ups', '/things-to-do', '/finds', '/guides']
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: new URL(path, origin).toString(),
    changeFrequency: path === '/' ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : 0.7,
  }))
  const [findResult, guideResult] = await Promise.allSettled([
    sanityClient.fetch<Entry[]>(query),
    sanityClient.fetch<Entry[]>(`*[${publishedGuideFilter}] | order(_updatedAt desc)[0...5000] {
      "slug": slug.current, "updatedAt": _updatedAt
    }`, {}, {perspective: 'published', cache: 'no-store'}),
  ])
  const entries = (result: PromiseSettledResult<Entry[]>, path: string): MetadataRoute.Sitemap => {
    if (result.status === 'rejected') {
      console.error(`Unable to load ${path} for sitemap:`, result.reason)
      return []
    }
    return result.value.map((item) => ({
      url: new URL(`/${path}/${encodeURIComponent(item.slug)}`, origin).toString(),
      lastModified: new Date(item.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.6,
    }))
  }
  return [...staticEntries, ...entries(findResult, 'finds'), ...entries(guideResult, 'guides')]
}
