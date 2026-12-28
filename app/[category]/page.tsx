import Link from 'next/link'
import {notFound} from 'next/navigation'
import type {Metadata} from 'next'
import FindCard, {type FindCardData} from '@/components/FindCard'
import {sanityClient} from '@/sanity/lib/sanity'

const categories = {
  freebies: {type: 'freebie', title: 'Freebies in Toronto', description: 'Discover free samples, giveaways, and experiences around Toronto & the GTA.'},
  deals: {type: 'deal', title: 'Deals & Discounts in Toronto', description: 'Find current local deals, restaurant offers and shopping discounts across Toronto and the GTA.'},
  events: {type: 'event', title: 'Events in Toronto', description: 'Explore upcoming events, pop-ups, and festivals.'},
  food: {type: 'food', title: 'Food & Drink Deals in Toronto', description: 'Discover Toronto and GTA food offers, restaurant openings, free samples and dining deals.'},
  'things-to-do': {type: 'things-to-do', title: 'Things to Do in Toronto', description: 'Find local experiences, activities and places to explore across Toronto and the GTA.'},
  'pop-ups': {type: 'pop-up', title: 'Pop-Ups in Toronto & the GTA', description: 'Explore upcoming brand activations, sampling pop-ups, limited-time experiences and launches in Toronto & the GTA.'},
} as const

export const dynamic = 'force-dynamic'

const query = `*[_type == "find" && defined(slug.current) && !("birthday-freebie" in coalesce(tags, [])) && (type == $type || ($type == "pop-up" && "pop-up" in tags)) && (!defined(endDate) || dateTime(endDate) >= dateTime(now()))] | order(startDate desc, _createdAt desc)[0...60] {
  _id, title, "slug": slug.current, type, summary, isFree, price, startDate,
  "brandLogoUrl": brand->logo.asset->url,
  "brandName": brand->name,
  "imageUrl": coalesce(image.asset->url, brand->image.asset->url, locations[0]->image.asset->url),
  "imageAlt": select(defined(image.asset) => image.alt, defined(brand->image.asset) => brand->image.alt, defined(locations[0]->image.asset) => locations[0]->image.alt, null), "venue": locations[0]->name
}`


export function generateStaticParams() {
  return Object.keys(categories).map((category) => ({category}))
}

export async function generateMetadata({params}: {params: Promise<{category: string}>}): Promise<Metadata> {
  const {category} = await params
  const info = categories[category as keyof typeof categories]
  return {title: info ? info.title : 'Not found', description: info?.description, alternates: {canonical: `/${category}`}}
}

export default async function CategoryPage({params}: {params: Promise<{category: string}>}) {
  const {category} = await params
  const info = categories[category as keyof typeof categories]
  if (!info) notFound()

  const finds = await sanityClient.fetch<FindCardData[]>(query, {type: info.type})
  return (
    <main className="min-h-screen bg-[#faf9f6] text-black">
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-16">
        <Link href="/" className="text-sm font-semibold text-black/60 hover:underline">← Back to home</Link>
        <h1 className="mt-8 text-4xl font-bold tracking-tight md:text-5xl">{info.title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-black/60">{info.description}</p>
        {(category === 'freebies' || category === 'deals') && (
          <Link href="/birthday-freebies" className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fff1cc] p-6">
            <div><h2 className="text-xl font-bold">Birthday Freebies 🎂</h2><p className="mt-1 text-sm text-black/70">Explore year-round birthday gifts, meals, drinks and treats.</p></div>
            <span className="text-sm font-semibold">Browse rewards →</span>
          </Link>
        )}
        {finds.length ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {finds.map((find) => <FindCard key={find._id} find={find} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-black/10 bg-white p-10 text-center">
            <h2 className="text-xl font-bold">No Finds here yet</h2>
            <p className="mt-2 text-black/60">Check back soon for new discoveries.</p>
          </div>
        )}
      </div>
    </main>
  )
}
