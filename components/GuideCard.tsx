import Link from 'next/link'
import {guideCategoryLabel} from '@/lib/guide-categories'
import {formatGuideDate, type GuideSummary} from '@/lib/guides'

export default function GuideCard({guide}: {guide: GuideSummary}) {
  return (
    <Link href={`/guides/${encodeURIComponent(guide.slug)}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-[16/10] overflow-hidden bg-[#fff1cc]">
        {guide.imageUrl ? (
          // Sanity serves the image directly and retains the original alt text.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={guide.imageUrl} alt={guide.imageAlt || guide.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : <div className="flex h-full items-center justify-center text-2xl font-extrabold tracking-tight text-black/60">Toronto Guides</div>}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-[#fff1cc] px-3 py-1">{guideCategoryLabel(guide.category)}</span>
          <time dateTime={guide.publishedAt} className="text-black/50">{formatGuideDate(guide.publishedAt)}</time>
        </div>
        <h2 className="text-xl font-extrabold leading-snug tracking-tight group-hover:underline">{guide.title}</h2>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-black/65">{guide.excerpt}</p>
        <span className="mt-auto pt-5 text-sm font-semibold">Read guide →</span>
      </div>
    </Link>
  )
}
