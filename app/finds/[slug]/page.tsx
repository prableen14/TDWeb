import Link from 'next/link'
import {notFound} from 'next/navigation'
import type {Metadata} from 'next'
import {getSiteUrl, isIndexableSite} from '@/lib/site-url'
import {sanityClient} from '@/sanity/lib/sanity'

type TextSpan = {_key?: string; _type: string; text?: string; marks?: string[]}
type DescriptionBlock = {_key?: string; _type: string; style?: string; children?: TextSpan[]}
type Venue = {name?: string; address?: string; neighbourhood?: string; city?: string; province?: string; postalCode?: string}
type Find = {
  title: string
  slug: string
  type?: string
  summary?: string
  description?: DescriptionBlock[]
  isFree?: boolean
  price?: string
  admissionType?: string
  bookingType?: string
  startDate?: string
  endDate?: string
  expired?: boolean
  imageUrl?: string
  imageAlt?: string
  brand?: string
  brandLogoUrl?: string
  locations?: (Venue | null)[]
  howToClaim?: string
  restrictions?: string
  sourceUrl?: string
  tags?: string[]
  birthdayEligibility?: "standard" | "prior-purchase" | "with-purchase"
  birthdayWindow?: string
  birthdayVerifiedAt?: string
}

const findQuery = `*[_type == "find" && slug.current == $slug][0] {
  title,
  "slug": slug.current,
  type,
  summary,
  description,
  isFree,
  price,
  admissionType,
  bookingType,
  startDate,
  endDate,
  "expired": defined(endDate) && dateTime(endDate) < dateTime(now()),
  "imageUrl": coalesce(image.asset->url, brand->image.asset->url, locations[0]->image.asset->url),
  "imageAlt": select(defined(image.asset) => image.alt, defined(brand->image.asset) => brand->image.alt, defined(locations[0]->image.asset) => locations[0]->image.alt, null),
  "brand": brand->name,
  "brandLogoUrl": brand->logo.asset->url,
  "locations": locations[]->{name, address, neighbourhood, city, province, postalCode},
  howToClaim,
  restrictions,
  sourceUrl,
  tags, birthdayEligibility, birthdayWindow, birthdayVerifiedAt
}`

const categoryNames: Record<string, string> = {
  freebie: 'Freebies',
  deal: 'Deals',
  event: 'Events',
  food: 'Food & Drinks',
  'things-to-do': 'Things To Do',
  'pop-up': 'Pop-Ups',
}
const categoryPaths: Record<string, string> = {
  freebie: '/freebies',
  deal: '/deals',
  event: '/events',
  food: '/food',
  'things-to-do': '/things-to-do',
  'pop-up': '/pop-ups',
}
const bookingNames: Record<string, string> = {
  'walk-in': 'Walk-in',
  rsvp: 'RSVP required',
  tickets: 'Tickets required',
}
const admissionNames: Record<string, string> = {
  free: 'Free',
  paid: 'Paid',
  'free-with-purchase': 'Free with purchase',
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function Description({blocks}: {blocks: DescriptionBlock[]}) {
  return (
    <div className="space-y-4 text-base leading-8 text-black/75">
      {blocks.filter((block) => block._type === 'block').map((block, index) => {
        const children = (block.children || []).map((span, spanIndex) => {
          let node: React.ReactNode = span.text || ''
          if (span.marks?.includes('strong')) node = <strong>{node}</strong>
          if (span.marks?.includes('em')) node = <em>{node}</em>
          return <span key={span._key || spanIndex}>{node}</span>
        })
        if (block.style === 'h2') return <h2 key={block._key || index} className="text-2xl font-bold text-black">{children}</h2>
        if (block.style === 'h3') return <h3 key={block._key || index} className="text-xl font-bold text-black">{children}</h3>
        return <p key={block._key || index}>{children}</p>
      })}
    </div>
  )
}

async function getFind(slug: string) {
  return sanityClient.fetch<Find | null>(findQuery, {slug}, {perspective: 'published', cache: 'no-store'})
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}): Promise<Metadata> {
  const {slug} = await params
  const find = await getFind(slug)
  if (!find) return {title: 'Find not found', robots: {index: false, follow: false}}
  const expired = Boolean(find.expired)
  const title = find.title
  const description = find.summary || `Explore ${find.title} in Toronto and the GTA.`
  const path = `/finds/${encodeURIComponent(find.slug)}`
  const images = find.imageUrl ? [{url: find.imageUrl, alt: find.imageAlt || find.title}] : undefined
  return {
    title, description, alternates: {canonical: path},
    robots: {index: isIndexableSite() && !expired, follow: isIndexableSite()},
    openGraph: {title, description, url: path, type: 'website', locale: 'en_CA', siteName: 'Toronto Finds', images},
    twitter: {card: images ? 'summary_large_image' : 'summary', title, description, images},
  }
}


export default async function FindDetailPage({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params
  const find = await getFind(slug)
  if (!find) notFound()

  const expired = Boolean(find.expired)
  const isBirthday = find.tags?.includes('birthday-freebie')
  const categoryName = isBirthday ? 'Birthday Freebies' : categoryNames[find.type || ''] || 'Finds'
  const categoryPath = isBirthday ? '/birthday-freebies' : categoryPaths[find.type || ''] || '/finds'
  const isFree = find.isFree || find.admissionType === 'free'
  const birthdayPrice = find.birthdayEligibility === 'prior-purchase' ? 'Free after qualifying purchase' : find.birthdayEligibility === 'with-purchase' ? find.price || 'Free with purchase' : null
  const validSource = find.sourceUrl && /^https?:\/\//i.test(find.sourceUrl) ? find.sourceUrl : null

  const origin = getSiteUrl()
  const breadcrumbs = origin ? {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', origin).href},
      {'@type': 'ListItem', position: 2, name: categoryName, item: new URL(categoryPath, origin).href},
      {'@type': 'ListItem', position: 3, name: find.title, item: new URL(`/finds/${encodeURIComponent(find.slug)}`, origin).href},
    ],
  } : null

  return (
    <main className="min-h-screen bg-[#faf9f6] text-black">
      {breadcrumbs && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(breadcrumbs).replace(/</g, '\\u003c')}} />}
      <article className="mx-auto max-w-5xl px-6 pb-24 pt-12 md:pt-20">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-black/60">
          <Link href="/" className="hover:underline">Home</Link>
          <span className="mx-2">/</span>
          <Link href={categoryPath} className="hover:underline">{categoryName}</Link>
        </nav>

        {expired && (
          <div role="status" className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
            <p className="text-lg font-bold">This offer or event has ended</p>
            <p className="mt-2 text-sm">This listing is no longer active. The details below are kept for reference. <Link href="/finds" className="font-semibold underline">Explore current Toronto deals and events</Link>.</p>
          </div>
        )}
        <div className="mb-6 flex flex-wrap gap-2">
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold ring-1 ring-black/10">{categoryName}</span>
          {expired && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">EXPIRED</span>}
          {isBirthday && birthdayPrice && !expired && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">{birthdayPrice}</span>}
          {isFree && !expired && !birthdayPrice && <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">FREE</span>}
          {find.tags?.map((tag) => <span key={tag} className="rounded-full bg-white px-3 py-1 text-xs text-black/65 ring-1 ring-black/10">{tag.replaceAll('-', ' ')}</span>)}
        </div>

        <div className="flex items-start justify-between gap-5">
          <h1 className="min-w-0 max-w-4xl flex-1 text-4xl font-bold tracking-tight md:text-6xl">{find.title}</h1>
          {find.brandLogoUrl && find.brand && (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-white p-2 shadow-sm sm:h-20 sm:w-20" title={find.brand}>
              <img src={find.brandLogoUrl} alt={`${find.brand} logo`} className="h-full w-full object-contain" />
            </div>
          )}
        </div>
        {find.summary && <p className="mt-6 max-w-3xl text-lg leading-8 text-black/65">{find.summary}</p>}

        {(!isBirthday || find.imageUrl) && <div className="mt-10 overflow-hidden rounded-3xl bg-neutral-100">
          {find.imageUrl ? (
            <img src={find.imageUrl} alt={find.imageAlt || find.title} className="max-h-[560px] w-full object-cover" />
          ) : (
            <div className="flex aspect-[16/7] items-center justify-center text-7xl" aria-label="No image available">
              {find.type === 'freebie' ? '🎁' : find.type === 'deal' ? '💰' : find.type === 'event' ? '📅' : find.type === 'food' ? '🍜' : '✨'}
            </div>
          )}
        </div>}

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-10">
            {find.description && find.description.length > 0 && (
              <section>
                <h2 className="mb-4 text-2xl font-bold">About this Find</h2>
                <Description blocks={find.description} />
              </section>
            )}

            {find.howToClaim && (
              <section>
                <h2 className="mb-4 text-2xl font-bold">How to claim or attend</h2>
                <p className="whitespace-pre-line leading-8 text-black/75">{find.howToClaim}</p>
              </section>
            )}

            {find.restrictions && (
              <section>
                <h2 className="mb-4 text-2xl font-bold">Important details</h2>
                <p className="whitespace-pre-line leading-8 text-black/75">{find.restrictions}</p>
              </section>
            )}

            {find.locations?.some((venue) => venue != null) && (
              <section>
                <h2 className="mb-4 text-2xl font-bold">Location{find.locations.filter((venue) => venue != null).length > 1 ? 's' : ''}</h2>
                <div className="space-y-3">
                  {find.locations.filter((venue): venue is Venue => venue != null).map((venue, index) => (
                    <div key={index} className="rounded-2xl border border-black/10 bg-white p-5">
                      <h3 className="font-semibold">{venue.name || 'Venue'}</h3>
                      <p className="mt-1 text-sm text-black/60">
                        {[venue.address, venue.neighbourhood, venue.city, venue.province].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="h-fit rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">At a glance</h2>
            <dl className="mt-5 space-y-5 text-sm">
              {isBirthday && find.birthdayWindow && (
                <div><dt className="font-semibold">Birthday claim window</dt><dd className="mt-1 text-black/65">{find.birthdayWindow}</dd></div>
              )}
              {isBirthday && find.birthdayVerifiedAt && (
                <div><dt className="font-semibold">Last verified</dt><dd className="mt-1 text-black/65">{new Intl.DateTimeFormat('en-CA', {timeZone: 'UTC', dateStyle: 'medium'}).format(new Date(find.birthdayVerifiedAt))}</dd></div>
              )}
              {(find.startDate || find.endDate) && (
                <div>
                  <dt className="font-semibold">📅 When</dt>
                  {find.startDate && <dd className="mt-1 text-black/65">Starts: {formatDate(find.startDate)}</dd>}
                  {find.endDate && <dd className="mt-1 text-black/65">Ends: {formatDate(find.endDate)}</dd>}
                  <dd className="mt-1 text-xs text-black/45">Toronto time</dd>
                </div>
              )}
              {(isFree || find.price || find.admissionType) && (
                <div>
                  <dt className="font-semibold">💰 Admission / price</dt>
                  <dd className="mt-1 text-black/65">{birthdayPrice || (isFree ? 'Free' : find.price || admissionNames[find.admissionType || ''] || 'See official details')}</dd>
                </div>
              )}
              {find.bookingType && (
                <div>
                  <dt className="font-semibold">🎟️ Booking</dt>
                  <dd className="mt-1 text-black/65">{bookingNames[find.bookingType] || find.bookingType}</dd>
                </div>
              )}
            </dl>
            {validSource && (
              <a href={validSource} target="_blank" rel="noopener noreferrer" className="mt-7 block rounded-full bg-black px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-black/80">
                View official details ↗
              </a>
            )}
          </aside>
        </div>

        <Link href={categoryPath} className="mt-14 inline-block text-sm font-semibold hover:underline">← More {categoryName}</Link>
      </article>
    </main>
  )
}
