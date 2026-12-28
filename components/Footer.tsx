'use client'

import Image from 'next/image'
import Link from 'next/link'
import {usePathname} from 'next/navigation'

const sections = [
  {
    title: 'Explore',
    links: [
      {label: 'All Finds', href: '/finds'},
      {label: 'Deals', href: '/deals'},
      {label: 'Freebies', href: '/freebies'},
      {label: 'Birthday Freebies', href: '/birthday-freebies'},
      {label: 'Food & Drinks', href: '/food'},
    ],
  },
  {
    title: "What's On",
    links: [
      {label: 'Events', href: '/events'},
      {label: 'Pop-Ups', href: '/pop-ups'},
      {label: 'Free Today', href: '/free-today'},
      {label: 'This Weekend', href: '/this-weekend'},
    ],
  },
  {
    title: 'Toronto Finds',
    links: [
      {label: 'Near Me', href: '/near-me'},
      {label: 'Guides', href: '/guides'},
      {label: 'For Brands', href: '/for-brands'},
    ],
  },
]

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffc400]'
const footerLink = `inline-flex min-h-9 items-center rounded-sm text-sm text-white/75 transition-colors hover:text-[#ffc400] ${focus}`

export default function Footer({year, newsletterEnabled = false}: {year: number; newsletterEnabled?: boolean}) {
  const pathname = usePathname()
  if (pathname === '/studio' || pathname?.startsWith('/studio/')) return null

  return (
    <footer className="border-t-4 border-[#ffc400] bg-[#171717] text-white">
      <div className="mx-auto max-w-7xl px-6 pt-12 sm:px-8 lg:pt-16">
        <div className="grid gap-x-8 gap-y-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,2fr)] lg:gap-x-14">
          <div>
            <Link href="/" aria-label="Toronto Finds home" className={`inline-flex items-center gap-3 rounded-md ${focus}`}>
              <Image src="/logo_TDiscounts.png" alt="" width={52} height={52} className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1" />
              <span>
                <span className="block text-xl font-extrabold leading-tight tracking-tight">Toronto Finds<span className="text-[#ffc400]">.</span></span>
                <span className="mt-1 block text-xs text-white/65">by Toronto Discounts</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-white/70">Discover local deals, freebies, pop-ups and things to do in Toronto and the GTA.</p>
            <a
              href="https://www.instagram.com/torontodiscounts/"
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#ffc400] px-5 py-3 text-sm font-bold text-black transition-colors hover:bg-[#ffb800] ${focus}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <path d="M17.5 6.5h.01" strokeWidth="2.5" />
              </svg>
              Follow @torontodiscounts
            </a>
          </div>

          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 sm:gap-x-8">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-3 text-base font-bold tracking-tight text-white">{section.title}</h2>
                <ul className="space-y-1">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={footerLink}>{link.label}</Link>
                    </li>
                  ))}
                  {section.title === 'Toronto Finds' && (
                    <>
                      <li><a href="mailto:discountstoronto@gmail.com" className={footerLink}>Contact Us</a></li>
                      {newsletterEnabled && (
                        <>
                          <li><Link href="/newsletter" className={footerLink}>Weekly Newsletter</Link></li>
                          <li><Link href="/newsletter/privacy" className={footerLink}>Newsletter Privacy</Link></li>
                        </>
                      )}
                    </>
                  )}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 py-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between lg:mt-14">
          <p>© {year} Toronto Discounts. All rights reserved.</p>
          <p>Offer availability may change. Check listings before visiting.</p>
        </div>
      </div>
    </footer>
  )
}
