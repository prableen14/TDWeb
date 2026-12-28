import type {FindCardData} from '@/components/FindCard'
import {sanityClient} from '@/sanity/lib/sanity'

export type BirthdayEligibility = 'standard' | 'prior-purchase' | 'with-purchase'
export type BirthdayFind = FindCardData & {
  birthdayEligibility: BirthdayEligibility
  birthdayWindow?: string
  birthdayVerifiedAt?: string
}

export async function getBirthdayFinds(): Promise<BirthdayFind[]> {
  return sanityClient.fetch<BirthdayFind[]>(`*[
    _type == "find" && defined(slug.current) &&
    "birthday-freebie" in tags &&
    birthdayEligibility in ["standard", "prior-purchase", "with-purchase"] &&
    (!defined(endDate) || dateTime(endDate) >= dateTime(now()))
  ] | order(title asc) {
    _id, title, "slug": slug.current, type, summary, isFree, price,
    birthdayEligibility, birthdayWindow, birthdayVerifiedAt,
    "brandName": brand->name, "brandLogoUrl": brand->logo.asset->url,
    "imageUrl": coalesce(image.asset->url, brand->image.asset->url),
    "imageAlt": select(defined(image.asset) => image.alt, brand->image.alt)
  }`, {}, {perspective: 'published', cache: 'no-store'})
}
