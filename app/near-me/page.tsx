import type {Metadata} from 'next'
import {sanityClient} from '@/sanity/lib/sanity'
import NearMeExplorer, {type NearbyFind} from '@/components/NearMeExplorer'

export const metadata: Metadata = {
  title: 'Find Freebies, Deals & Events Near Me',
  description: 'Explore location-based freebies, deals, events and things to do near you in Toronto and the GTA. Filter by category and distance.',
  alternates: {canonical: '/near-me'},
}

export const dynamic = 'force-dynamic'

const query = `*[_type == "find" && defined(slug.current) && defined(locations) && (!defined(endDate) || dateTime(endDate) >= dateTime(now()))][0...1000] {
  _id, title, "slug": slug.current, type, tags, summary, isFree, price, startDate, endDate,
  "imageUrl": coalesce(image.asset->url, brand->image.asset->url, locations[0]->image.asset->url),
  "imageAlt": select(defined(image.asset) => image.alt, defined(brand->image.asset) => brand->image.alt, defined(locations[0]->image.asset) => locations[0]->image.alt, null),
  "venues": locations[]->{name, address, city, neighbourhood, "lat": location.lat, "lng": location.lng}
}`

export default async function NearMePage() {
  let finds: NearbyFind[] = []
  try {
    finds = await sanityClient.fetch<NearbyFind[]>(query)
  } catch (error) {
    console.error('Unable to load nearby Finds:', error)
  }
  return <NearMeExplorer finds={finds} />
}
