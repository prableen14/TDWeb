import type {Metadata} from 'next'
import Link from 'next/link'
import GuideCard from '@/components/GuideCard'
import {guideCategories} from '@/lib/guide-categories'
import {getGuides} from '@/lib/guides'

const title = 'Toronto Guides: Free Things to Do, Deals & Events'
const description = 'Plan your next Toronto adventure with local guides to free things to do, weekend events, pop-ups, seasonal activities and ways to save.'

export const metadata: Metadata = {
  title, description,
  alternates: {canonical: '/guides'},
  openGraph: {title, description, type: 'website', url: '/guides', locale: 'en_CA', siteName: 'Toronto Discounts'},
  twitter: {card: 'summary', title, description},
}

export default async function GuidesPage({searchParams}: {searchParams: Promise<{category?: string | string[]}>}) {
  const {category} = await searchParams
  const selected = typeof category === 'string' && guideCategories.some((item) => item.value === category) ? category : undefined
  const guides = await getGuides()
  const visible = selected ? guides.filter((guide) => guide.category === selected) : guides

  return (
    <main className="min-h-screen bg-[#faf9f6] text-black">
      <section className="mx-auto max-w-7xl px-6 pb-12 pt-16 sm:pt-24">
        <div className="max-w-3xl">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">Toronto Guides</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-black/65">Find new ways to explore the city, make the most of your weekends and save money along the way.</p>
        </div>
        <nav aria-label="Guide categories" className="mt-9 flex flex-wrap gap-2">
          {[{title: 'All guides', value: ''}, ...guideCategories].map((item) => {
            const active = (selected || '') === item.value
            return <Link key={item.value} href={item.value ? `/guides?category=${item.value}` : '/guides'} aria-current={active ? 'page' : undefined} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${active ? 'border-black bg-black text-white' : 'border-black/10 bg-white hover:border-black'}`}>{item.title}</Link>
          })}
        </nav>
      </section>
      <section aria-label="Guides" className="mx-auto max-w-7xl px-6 pb-24">
        {visible.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((guide) => <GuideCard key={guide._id} guide={guide} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-black/10 bg-white p-10">
            <h2 className="text-2xl font-bold">{selected ? 'More guides coming soon' : 'Our first guides are coming soon'}</h2>
            <p className="mt-3 text-black/65">In the meantime, discover what’s happening around Toronto.</p>
            <Link href={selected ? '/guides' : '/finds'} className="mt-5 inline-block font-semibold underline">{selected ? 'Browse all guides' : 'Explore current Finds'} →</Link>
          </div>
        )}
      </section>
    </main>
  )
}
