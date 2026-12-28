import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {PortableText} from 'next-sanity'
import type {ComponentProps} from 'react'
import FindCard from '@/components/FindCard'
import GuideCard from '@/components/GuideCard'
import {guideCategoryLabel} from '@/lib/guide-categories'
import {formatGuideDate, getGuide, getGuides, getRelatedFinds} from '@/lib/guides'
import {getSiteUrl} from '@/lib/site-url'

type PageProps = {params: Promise<{slug: string}>}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const guide = await getGuide((await params).slug)
  if (!guide) notFound()
  const title = guide.seoTitle || guide.title
  const description = guide.seoDescription || guide.excerpt
  const path = `/guides/${encodeURIComponent(guide.slug)}`
  const images = guide.imageUrl ? [{url: guide.imageUrl, alt: guide.imageAlt || guide.title}] : undefined
  return {
    title, description, alternates: {canonical: path},
    openGraph: {
      type: 'article', title, description, url: path, siteName: 'Toronto Discounts', locale: 'en_CA',
      publishedTime: guide.publishedAt, modifiedTime: guide.updatedAt,
      authors: [guide.authorName || 'Toronto Discounts'], images,
    },
    twitter: {card: guide.imageUrl ? 'summary_large_image' : 'summary', title, description, images},
  }
}

function safeHref(href: unknown): string | undefined {
  if (typeof href !== 'string') return
  try {
    if (href.startsWith('/') && !href.startsWith('//') && new URL(href, 'https://torontofinds.com').origin === 'https://torontofinds.com') return href
    const url = new URL(href)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href
  } catch {}
}

const portableComponents: ComponentProps<typeof PortableText>['components'] = {
  block: {
    normal: ({children}) => <p className="my-5 leading-8">{children}</p>,
    h2: ({children}) => <h2 className="mb-4 mt-10 text-3xl font-extrabold leading-tight tracking-tight">{children}</h2>,
    h3: ({children}) => <h3 className="mb-3 mt-8 text-2xl font-bold tracking-tight">{children}</h3>,
    blockquote: ({children}) => <blockquote className="my-6 border-l-4 border-[#ffc400] pl-5 italic">{children}</blockquote>,
  },
  list: {
    bullet: ({children}) => <ul className="my-5 list-disc space-y-2 pl-6">{children}</ul>,
    number: ({children}) => <ol className="my-5 list-decimal space-y-2 pl-6">{children}</ol>,
  },
  marks: {
    link: ({children, value}) => {
      const href = safeHref(value?.href)
      if (!href) return <>{children}</>
      return href.startsWith('/') ? <Link href={href} className="font-semibold underline underline-offset-4">{children}</Link> :
        <a href={href} className="font-semibold underline underline-offset-4" target="_blank" rel="noopener noreferrer">{children}</a>
    },
  },
}

export default async function GuidePage({params}: PageProps) {
  const guide = await getGuide((await params).slug)
  if (!guide) notFound()
  const [finds, guides] = await Promise.all([
    getRelatedFinds(guide).catch((error) => {console.error('Unable to load guide Finds:', error); return []}),
    getGuides().catch((error) => {console.error('Unable to load other guides:', error); return []}),
  ])
  const otherGuides = guides.filter((item) => item._id !== guide._id).sort((a, b) => Number(b.category === guide.category) - Number(a.category === guide.category)).slice(0, 3)
  const author = guide.authorName || 'Toronto Discounts'
  const origin = getSiteUrl()
  const url = origin ? new URL(`/guides/${encodeURIComponent(guide.slug)}`, origin).href : undefined
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: guide.title, description: guide.excerpt, image: guide.imageUrl || undefined,
    datePublished: guide.publishedAt, dateModified: guide.updatedAt,
    author: {'@type': author === 'Toronto Discounts' ? 'Organization' : 'Person', name: author, ...(author === 'Toronto Discounts' && origin ? {url: origin} : {})},
    publisher: {'@type': 'Organization', name: 'Toronto Discounts', ...(origin ? {url: origin, logo: {'@type': 'ImageObject', url: new URL('/logo_TDiscounts.png', origin).href}} : {})},
    mainEntityOfPage: url, url, inLanguage: 'en-CA',
  }
  const creditUrl = safeHref(guide.imageSource)
  // Keep provenance in Sanity. Only expose attribution when a license requires
  // it or when attribution requirements are unclear.
  const optionalCredit = /\bCC0\b|\bPexels License\b/i.test(guide.imageCredit || '')
  const showImageAttribution = Boolean(guide.imageUrl && (guide.imageCredit || creditUrl) && !optionalCredit)
  const isCcBySa4 = /\bCC BY-SA 4\.0\b/i.test(guide.imageCredit || '')
  return (
    <main className="min-h-screen bg-[#faf9f6] text-black">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd).replace(/</g, '\\u003c')}} />
      <article className="mx-auto max-w-5xl px-6 pb-16 pt-10 sm:pt-16">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm font-semibold text-black/60"><Link href="/" className="hover:underline">Home</Link> / <Link href="/guides" className="hover:underline">Guides</Link></nav>
        <header className="mx-auto max-w-3xl">
          <span className="inline-block rounded-full bg-[#fff1cc] px-4 py-2 text-xs font-bold">{guideCategoryLabel(guide.category)}</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">{guide.title}</h1>
          <p className="mt-5 text-xl leading-8 text-black/65">{guide.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-black/10 pt-5 text-sm text-black/60">
            <span className="font-semibold text-black">{author}</span>
            <span>·</span><time dateTime={guide.publishedAt}>{formatGuideDate(guide.publishedAt)}</time>
            {guide.reviewedAt && <span>· Reviewed <time dateTime={guide.reviewedAt}>{formatGuideDate(guide.reviewedAt)}</time></span>}
          </div>
        </header>
        {guide.imageUrl && (
          <figure className="mt-8">
            {/* Sanity provides the original article image URL. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={guide.imageUrl} alt={guide.imageAlt || guide.title} className="mx-auto aspect-[16/9] w-full rounded-3xl object-cover" />
          </figure>
        )}
        <div className="mx-auto mt-9 max-w-3xl text-[17px] text-black/85">
          <PortableText value={guide.body} components={portableComponents} />
        </div>
      </article>
      {finds.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-3xl font-bold tracking-tight">Current related Finds</h2><p className="mt-2 text-black/60">Explore related listings that haven’t expired.</p></div>
            <Link href="/finds" className="text-sm font-semibold hover:underline">See all Finds →</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{finds.map((find) => <FindCard key={find._id} find={find} />)}</div>
        </section>
      )}
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="flex flex-col gap-5 rounded-3xl bg-[#fff1cc] p-8 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-2xl font-bold">Find something happening near you.</h2><p className="mt-2 text-black/65">Discover the latest freebies, deals, pop-ups and events across Toronto and the GTA.</p></div>
          <Link href="/near-me" className="shrink-0 rounded-full bg-black px-6 py-3 text-center font-semibold text-white">Explore Near Me →</Link>
        </div>
      </section>
      {otherGuides.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <h2 className="mb-6 text-3xl font-bold tracking-tight">More Toronto guides</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{otherGuides.map((item) => <GuideCard key={item._id} guide={item} />)}</div>
        </section>
      )}
      {showImageAttribution && (
        <footer className="mx-auto max-w-7xl px-6 pb-8 text-xs text-black/60">
          <details>
            <summary className="w-fit cursor-pointer underline underline-offset-2">Image attribution</summary>
            <p className="mt-2 leading-relaxed">
              {creditUrl ? <a href={creditUrl} target="_blank" rel="noopener noreferrer" className="underline">{guide.imageCredit || 'Photo source'}</a> : guide.imageCredit}
              {isCcBySa4 && <> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="underline">License</a></>}
            </p>
          </details>
        </footer>
      )}
    </main>
  )
}
