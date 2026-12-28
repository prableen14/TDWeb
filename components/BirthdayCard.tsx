import Link from 'next/link'
import type {BirthdayFind} from '@/lib/birthday-finds'

export default function BirthdayCard({find}: {find: BirthdayFind}) {
  const label = find.birthdayEligibility === 'prior-purchase' ? 'Prior purchase required' : find.birthdayEligibility === 'with-purchase' ? 'Purchase required' : 'Birthday reward'
  return (
    <Link href={`/finds/${find.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      {find.imageUrl ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-neutral-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={find.imageUrl} alt={find.imageAlt || find.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        </div>
      ) : (
        <div className="flex min-h-24 items-center gap-4 bg-[#fff1cc] px-5 py-4">
          {find.brandLogoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={find.brandLogoUrl} alt="" className="h-12 w-12 rounded-xl bg-white object-contain p-1" />
          ) : <span aria-hidden="true" className="text-3xl">🎁</span>}
          <span className="font-extrabold tracking-tight">{find.brandName || 'Birthday reward'}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${find.birthdayEligibility === 'standard' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-950'}`}>{label}</span>
        </div>
        <h3 className="text-xl font-bold leading-snug group-hover:underline">{find.title}</h3>
        {find.summary && <p className="mt-3 text-sm leading-6 text-black/70">{find.summary}</p>}
        {find.birthdayWindow && <p className="mt-4 text-sm font-semibold">Claim: <span className="font-normal text-black/65">{find.birthdayWindow}</span></p>}
        <span className="mt-auto pt-5 text-sm font-semibold">How to claim →</span>
      </div>
    </Link>
  )
}
