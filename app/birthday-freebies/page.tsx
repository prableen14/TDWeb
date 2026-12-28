import type {Metadata} from 'next'
import Link from 'next/link'
import BirthdayCard from '@/components/BirthdayCard'
import {getBirthdayFinds, type BirthdayEligibility} from '@/lib/birthday-finds'

export const dynamic = 'force-dynamic'
const title = 'Birthday Freebies in Toronto & the GTA'
const description = 'Find free birthday food, drinks, beauty gifts and other rewards in Toronto and the GTA. See how to sign up, when to claim and which offers require a purchase.'
export const metadata: Metadata = {
  title, description,
  alternates: {canonical: '/birthday-freebies'},
  openGraph: {title, description, url: '/birthday-freebies', type: 'website'},
}

const groups: {key: BirthdayEligibility; id: string; title: string; description: string}[] = [
  {key: 'standard', id: 'free-rewards', title: 'Free birthday rewards', description: 'Sign up for the brand’s birthday program. Check each reward for membership, dine-in or coupon conditions.'},
  {key: 'prior-purchase', id: 'prior-purchase', title: 'Free after qualifying purchases', description: 'These rewards are free to redeem when you meet the brand’s earlier spending or loyalty requirements.'},
  {key: 'with-purchase', id: 'with-purchase', title: 'Free with a purchase', description: 'These birthday extras require you to buy something when you claim them.'},
]

export default async function BirthdayFreebiesPage() {
  const finds = await getBirthdayFinds()
  return (
    <main className="min-h-screen bg-[#faf9f6] text-black">
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-12 sm:pt-16">
        <Link href="/freebies" className="text-sm font-semibold text-black/60 hover:underline">← All freebies</Link>
        <section className="mt-6 overflow-hidden rounded-3xl bg-[#fff1cc] p-7 sm:p-12">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">{title}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-black/70">Make your birthday a little sweeter. Discover birthday gifts, free food, drinks and treats from participating brands across the GTA.</p>
              <p className="mt-5 text-sm font-semibold">Sign up before your birthday — many rewards require advance registration.</p>
            </div>
            <span aria-hidden="true" className="hidden shrink-0 text-8xl lg:block">🎂</span>
          </div>
          {finds.length > 0 && (
            <nav aria-label="Birthday reward categories" className="mt-8 flex flex-wrap gap-2">
              {groups.map(group => {
                const count = finds.filter(find => find.birthdayEligibility === group.key).length
                return count > 0 && <a key={group.id} href={`#${group.id}`} className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold hover:border-black">{group.title} ({count})</a>
              })}
            </nav>
          )}
        </section>
        {groups.map(group => {
          const items = finds.filter(find => find.birthdayEligibility === group.key)
          return items.length > 0 && (
            <section key={group.id} id={group.id} className="mt-14 scroll-mt-6">
              <h2 className="text-3xl font-bold tracking-tight">{group.title}</h2>
              <p className="mt-3 max-w-3xl leading-7 text-black/65">{group.description}</p>
              <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map(find => <BirthdayCard key={find._id} find={find} />)}
              </div>
            </section>
          )
        })}
        {!finds.length && <p className="mt-10 rounded-2xl border border-black/10 bg-white p-8">Birthday rewards coming soon.</p>}
        <section className="mt-14 rounded-2xl border border-black/10 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold">Before you go</h2>
          <p className="mt-3 max-w-3xl leading-7 text-black/70">Offers can change and participating locations may vary. Check the official source linked on each listing, confirm your reward is available in your account and bring ID if required. Most birthday rewards are limited to one per person per year.</p>
        </section>
      </div>
    </main>
  )
}
