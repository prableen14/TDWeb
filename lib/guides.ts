import {cache, type ComponentProps} from 'react'
import {PortableText} from 'next-sanity'
import {sanityClient} from '@/sanity/lib/sanity'
import type {FindCardData} from '@/components/FindCard'

export type GuideSummary = {
  _id: string
  title: string
  slug: string
  category?: string
  excerpt: string
  imageUrl?: string
  imageAlt?: string
  authorName?: string
  publishedAt: string
  reviewedAt?: string
  updatedAt: string
}

export type Guide = GuideSummary & {
  body: ComponentProps<typeof PortableText>['value']
  imageCredit?: string
  imageSource?: string
  relatedMode?: string
  relatedIds?: string[]
  seoTitle?: string
  seoDescription?: string
}

type ActiveFind = FindCardData & {endDate?: string}
const options = {perspective: 'published' as const, cache: 'no-store' as const}
export const publishedGuideFilter = '_type == "guide" && defined(slug.current) && defined(title) && defined(excerpt) && count(body) > 0 && defined(publishedAt) && dateTime(publishedAt) <= dateTime(now())'
const summaryProjection = `_id, title, "slug": slug.current, category, excerpt, authorName, publishedAt, reviewedAt,
  "updatedAt": _updatedAt, "imageUrl": coverImage.asset->url, "imageAlt": coverImage.alt`

export const getGuides = cache(async () => sanityClient.fetch<GuideSummary[]>(
  `*[${publishedGuideFilter}] | order(publishedAt desc) { ${summaryProjection} }`,
  {}, options,
))

export const getGuide = cache(async (slug: string) => sanityClient.fetch<Guide | null>(
  `*[${publishedGuideFilter} && slug.current == $slug][0] {
    ${summaryProjection}, body, "imageCredit": coverImage.credit, "imageSource": coverImage.sourceUrl,
    relatedMode, "relatedIds": relatedFinds[]._ref, seoTitle, seoDescription
  }`, {slug}, options,
))

const findProjection = `_id, title, "slug": slug.current, type, summary, isFree, price, birthdayEligibility, startDate, endDate,
  "brandLogoUrl": brand->logo.asset->url, "brandName": brand->name,
  "imageUrl": coalesce(image.asset->url, brand->image.asset->url, locations[0]->image.asset->url),
  "imageAlt": select(defined(image.asset) => image.alt, defined(brand->image.asset) => brand->image.alt, defined(locations[0]->image.asset) => locations[0]->image.alt, null),
  "venue": locations[0]->name`

function torontoDay(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(date)
  const part = (type: string) => parts.find((item) => item.type === type)?.value
  return `${part('year')}-${part('month')}-${part('day')}`
}

function dayOffset(day: string, offset: number) {
  const date = new Date(day + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}

export async function getRelatedFinds(guide: Guide): Promise<FindCardData[]> {
  const mode = guide.relatedMode || 'manual'
  const ids = (guide.relatedIds || []).filter(Boolean)
  if (mode === 'none' || (mode === 'manual' && !ids.length)) return []

  const filters: Record<string, string> = {
    manual: '_id in $ids',
    'this-week': 'defined(startDate)',
    'this-weekend': 'defined(startDate)',
    freebies: '(type == "freebie" || isFree == true || admissionType == "free") && admissionType != "free-with-purchase"',
    deals: 'type == "deal"',
    'pop-ups': 'type == "pop-up"',
  }
  if (!filters[mode]) return []
  const finds = await sanityClient.fetch<ActiveFind[]>(
    `*[_type == "find" && defined(slug.current) && (!defined(endDate) || dateTime(endDate) >= dateTime(now())) && (${filters[mode]}) ${mode === "manual" ? "" : '&& !("birthday-freebie" in coalesce(tags, []))'}]
      | order(coalesce(startDate, _createdAt) asc) { ${findProjection} }`,
    mode === 'manual' ? {ids} : {}, options,
  )
  if (mode === 'manual') {
    const byId = new Map(finds.map((find) => [find._id, find]))
    return ids.flatMap((id) => byId.has(id) ? [byId.get(id)!] : []).slice(0, 12)
  }
  if (mode === 'this-week' || mode === 'this-weekend') {
    const today = torontoDay(new Date())
    const weekday = new Date(today + 'T12:00:00Z').getUTCDay()
    // On Saturday or Sunday, keep the current weekend instead of skipping ahead.
    const fridayOffset = weekday === 0 ? -2 : 5 - weekday
    const start = mode === 'this-week' ? today : dayOffset(today, fridayOffset)
    const end = dayOffset(start, mode === 'this-week' ? 6 : 2)
    return finds.filter((find) => {
      if (!find.startDate) return false
      const begins = torontoDay(new Date(find.startDate))
      const finishes = find.endDate ? torontoDay(new Date(find.endDate)) : begins
      return begins <= end && finishes >= start
    }).slice(0, 6)
  }
  return finds.slice(0, 6)
}

export function formatGuideDate(value: string) {
  return new Intl.DateTimeFormat('en-CA', {dateStyle: 'long', timeZone: 'America/Toronto'}).format(new Date(value))
}
