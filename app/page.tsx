import type {Metadata} from 'next'
import {getSiteUrl} from '@/lib/site-url'
import {newsletterOpen} from '@/lib/newsletter-public'

import Link from 'next/link'
import FindCard from '@/components/FindCard'
import BirthdayCard from '@/components/BirthdayCard'
import {getBirthdayFinds, type BirthdayFind} from '@/lib/birthday-finds'
import GuideCard from '@/components/GuideCard'
import {getGuides, type GuideSummary} from '@/lib/guides'
import {sanityClient} from '@/sanity/lib/sanity'

export const dynamic = 'force-dynamic'

const homeTitle = 'Toronto Finds | Freebies, Deals & Events in Toronto'
const homeDescription = 'Discover free samples, birthday freebies, local deals, pop-ups and things to do in Toronto and the GTA. Find what’s happening near you.'

export const metadata: Metadata = {
  title: {absolute: homeTitle},
  description: homeDescription,
  alternates: {canonical: '/'},
  openGraph: {title: homeTitle, description: homeDescription, url: '/', type: 'website', locale: 'en_CA', siteName: 'Toronto Finds'},
  twitter: {card: 'summary', title: homeTitle, description: homeDescription},
}

type Find = {
  _id: string
  title: string
  slug: string
  type: string
  summary?: string
  isFree?: boolean
  price?: string
  startDate?: string
  imageUrl?: string
  imageAlt?: string
  brandLogoUrl?: string
  brandName?: string
  venue?: string
  endDate?: string
  featured?: boolean
}

const categories = [
  {name: 'Freebies', emoji: '🎁', href: '/freebies'},
  {name: 'Birthday Freebies', emoji: '🎂', href: '/birthday-freebies'},
  {name: 'Deals', emoji: '💰', href: '/deals'},
  {name: 'Events', emoji: '📅', href: '/events'},
  {name: 'Food & Drinks', emoji: '🍜', href: '/food'},
  {name: 'Pop-Ups', emoji: '🎪', href: '/pop-ups'},
]

const findsQuery = `*[
  _type == "find" &&
  defined(slug.current) &&
  !("birthday-freebie" in coalesce(tags, [])) &&
  (!defined(endDate) || dateTime(endDate) >= dateTime(now()))
] | order(_createdAt desc)[0...150] {
  _id,
  title,
  "slug": slug.current,
  type,
  summary,
  isFree,
  price,
  startDate,
  endDate,
  featured,
  "brandLogoUrl": brand->logo.asset->url,
  "brandName": brand->name,
  "imageUrl": coalesce(image.asset->url, brand->image.asset->url, locations[0]->image.asset->url),
  "imageAlt": select(defined(image.asset) => image.alt, defined(brand->image.asset) => brand->image.alt, defined(locations[0]->image.asset) => locations[0]->image.alt, null),
  "venue": locations[0]->name
}`

function torontoDay(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value || ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

export default async function Home() {
  let finds: Find[] = []

  try {
    finds = await sanityClient.fetch<Find[]>(findsQuery)
  } catch (error) {
    console.error('Failed to load Finds:', error)
  }

  let guides: GuideSummary[] = []
  try {
    guides = (await getGuides()).slice(0, 3)
  } catch (error) {
    console.error('Failed to load Guides:', error)
  }

  let birthdayFinds: BirthdayFind[] = []
  try {
    birthdayFinds = (await getBirthdayFinds()).filter(find => find.birthdayEligibility === "standard").slice(0, 3)
  } catch (error) {
    console.error("Failed to load birthday rewards:", error)
  }

  const today = torontoDay(new Date())
  const weekEnd = new Date(today + 'T12:00:00Z')
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 6)
  const lastDay = weekEnd.toISOString().slice(0, 10)
  const happeningThisWeek = finds
    .filter((find) => {
      if (!find.startDate) return false
      const start = torontoDay(new Date(find.startDate))
      const end = find.endDate ? torontoDay(new Date(find.endDate)) : start
      return start <= lastDay && end >= today
    })
    .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''))
    .slice(0, 6)
  const featuredFinds = finds.filter((find) => find.featured).slice(0, 3)
  const latestFinds = finds.slice(0, 6)

  const origin = getSiteUrl()
  const siteJsonLd = origin ? {
    '@context': 'https://schema.org',
    '@graph': [
      {'@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: 'Toronto Finds', alternateName: 'Toronto Discounts', publisher: {'@id': origin + '/#organization'}, inLanguage: 'en-CA'},
      {'@type': 'Organization', '@id': origin + '/#organization', name: 'Toronto Discounts', url: origin + '/', logo: origin + '/logo_TDiscounts.png', sameAs: ['https://www.instagram.com/torontodiscounts/']},
    ],
  } : null

  return (
    <main className="min-h-screen bg-[#faf9f6] text-black">
      {siteJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(siteJsonLd).replace(/</g, '\\u003c')}} />}

      {/* HERO */}
      <section aria-labelledby="home-heading" className="mx-auto max-w-7xl px-4 pb-5 pt-7 text-center sm:px-6 sm:pt-8 lg:pt-10">
        <h1 id="home-heading" className="mx-auto max-w-4xl text-[2.75rem] font-extrabold leading-[1.05] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
          <span className="block">Explore Toronto.</span>
          <span className="block">Spend less.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-black/65 sm:mt-5 sm:text-lg">
          Discover the latest freebies, deals, pop-ups and experiences across Toronto &amp; the GTA.
        </p>

        <form
          action="/search"
          method="GET"
          role="search"
          aria-label="Search Toronto Finds"
          className="mx-auto mt-6 flex max-w-xl items-center gap-2 rounded-full border border-black/10 bg-white p-1.5 shadow-sm sm:mt-7"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="ml-3 h-5 w-5 shrink-0 text-black/50">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            type="search"
            name="q"
            aria-label="Search brands, deals, events or places"
            placeholder="Search brands, events, places..."
            className="min-w-0 flex-1 rounded-md bg-transparent py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#ffc400] sm:text-base"
          />
          <button
            type="submit"
            className="shrink-0 cursor-pointer rounded-full bg-[#ffc400] px-5 py-3 text-sm font-bold! text-black transition hover:bg-[#ffb800] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:px-7"
          >
            Search
          </button>
        </form>

        <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <Link href="/near-me" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-black">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">
              <path d="M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            Explore Near Me
          </Link>
          <Link href="/this-weekend" className="inline-flex min-h-11 items-center justify-center rounded-full border border-black/20 bg-white px-5 py-2.5 text-sm font-semibold transition hover:border-black hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-black">
            What&apos;s On This Weekend
          </Link>
        </div>
        <p className="mt-3 text-sm text-black/60">
          Join our community of <a href="https://www.instagram.com/torontodiscounts/" target="_blank" rel="noopener noreferrer" className="font-semibold text-black underline underline-offset-4 decoration-black/30 hover:decoration-black focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-black">27,000+ followers on Instagram</a>.
        </p>
      </section>

      {/* CATEGORIES */}
      <nav aria-label="Browse categories" className="mx-auto max-w-7xl px-4 pb-9 sm:px-6 sm:pb-12">
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {categories.map((category) => (
            <Link
              key={category.href}
              href={category.href}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-2 text-sm font-semibold transition hover:border-black hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-black sm:px-4"
            >
              <span aria-hidden="true">{category.emoji}</span> {category.name}
            </Link>
          ))}
        </div>
      </nav>

      {/* HAPPENING THIS WEEK */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-7">
          <div>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Happening This Week</h2>
            <p className="mt-2 text-sm text-black/60">Upcoming freebies, pop-ups and events across Toronto &amp; the GTA.</p>
          </div>
          <Link href="/this-weekend" className="text-sm font-semibold hover:underline">Explore this weekend →</Link>
        </div>
        {happeningThisWeek.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {happeningThisWeek.map((find) => <FindCard key={find._id} find={find} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-black/10 bg-white p-8 text-black/60">
            Nothing scheduled for this week yet. <Link href="/events" className="font-semibold text-black underline">Browse all events</Link>.
          </div>
        )}
      </section>

      {/* FEATURED FINDS */}
      {featuredFinds.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-black/50">Handpicked for you</p>
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Featured Finds</h2>
            </div>
            <Link href="/finds" className="text-sm font-semibold hover:underline">View all →</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredFinds.map((find) => <FindCard key={find._id} find={find} />)}
          </div>
        </section>
      )}

      {/* LATEST FINDS */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-black/50">Fresh discoveries</p>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Latest Finds</h2>
          </div>
          <Link href="/finds" className="text-sm font-semibold hover:underline">View all →</Link>
        </div>
        {latestFinds.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestFinds.map((find) => <FindCard key={find._id} find={find} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-black/10 bg-white p-10 text-black/60">New Finds coming soon!</div>
        )}
      </section>

      {/* BIRTHDAY FREEBIES */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Birthday Freebies 🎂</h2>
            <p className="mt-3 text-black/60">Discover free birthday treats, drinks and gifts across Toronto &amp; the GTA.</p>
          </div>
          <Link href="/birthday-freebies" className="text-sm font-semibold hover:underline">View all birthday rewards →</Link>
        </div>
        {birthdayFinds.length > 0 && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {birthdayFinds.map(find => <BirthdayCard key={find._id} find={find} />)}
        </div>}
      </section>

      {/* GUIDES */}
      {guides.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Toronto Guides</h2>
              <p className="mt-3 text-black/60">Local tips, weekend plans and ways to save.</p>
            </div>
            <Link href="/guides" className="text-sm font-semibold hover:underline">View all guides →</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide) => <GuideCard key={guide._id} guide={guide} />)}
          </div>
        </section>
      )}

      {/* NEAR YOU */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="flex flex-col gap-6 rounded-3xl bg-[#fff1cc] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-black/60">Explore your neighbourhood</p>
            <h2 className="text-3xl font-bold tracking-tight">Find something near you 📍</h2>
            <p className="mt-3 max-w-xl text-black/65">Discover deals, free samples, pop-ups and events close to you, across Toronto and the GTA.</p>
          </div>
          <Link href="/near-me" className="inline-flex shrink-0 items-center justify-center rounded-full bg-black px-7 py-3 font-semibold text-white transition hover:bg-black/80">Explore Near Me →</Link>
        </div>
      </section>

      {/* DISCOVER SECTIONS */}
      <section className="mx-auto max-w-7xl px-6 pb-24">

        <h2 className="mb-8 text-3xl font-bold tracking-tight">
          Explore Toronto
        </h2>

        <div className="grid gap-4 md:grid-cols-3">

          <Link
            href="/free-today"
            className="rounded-2xl bg-[#fff1cc] p-8 transition hover:shadow-md"
          >
            <div className="mb-5 text-4xl">🎁</div>
            <h3 className="text-2xl font-bold">Free Today</h3>
            <p className="mt-2 text-sm text-black/60">
              Discover free food, samples, giveaways and experiences.
            </p>
          </Link>

          <Link
            href="/this-weekend"
            className="rounded-2xl bg-[#e8efff] p-8 transition hover:shadow-md"
          >
            <div className="mb-5 text-4xl">📅</div>
            <h3 className="text-2xl font-bold">This Weekend</h3>
            <p className="mt-2 text-sm text-black/60">
              Find upcoming events, pop-ups and festivals.
            </p>
          </Link>

          <Link
            href="/pop-ups"
            className="rounded-2xl bg-[#e7f4e8] p-8 transition hover:shadow-md"
          >
            <div className="mb-5 text-4xl">✨</div>
            <h3 className="text-2xl font-bold">Pop-Ups</h3>
            <p className="mt-2 text-sm text-black/60">
              Explore brand activations, limited-time experiences and sampling pop-ups.
            </p>
          </Link>

        </div>

      </section>

      {newsletterOpen()&&<section className="mx-auto max-w-7xl px-6 pb-20"><div className="rounded-3xl bg-[#fff1cc] p-8 text-center"><h2 className="text-3xl font-bold">The best finds near you, every week.</h2><p className="mt-3">Local freebies, deals and events delivered to your inbox.</p><Link href="/newsletter" className="mt-5 inline-block rounded-full bg-black px-7 py-3 font-semibold text-white">Subscribe for free</Link></div></section>}
    </main>
  )
}
