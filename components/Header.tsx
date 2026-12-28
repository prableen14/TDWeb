'use client'

import Link from 'next/link'
import Image from 'next/image'
import {useEffect, useRef, useState, type KeyboardEvent} from 'react'

const freebies = [
  {href: '/freebies', label: 'All Freebies'},
  {href: '/birthday-freebies', label: 'Birthday Freebies'},
  {href: '/food', label: 'Food & Drinks'},
]

const whatsOn = [
  {href: '/events', label: 'Events'},
  {href: '/pop-ups', label: 'Pop-Ups'},
  {href: '/this-weekend', label: 'This Weekend'},
]

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black'
const navLink = `flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap hover:bg-black/5 xl:px-0 xl:hover:bg-transparent xl:hover:underline xl:underline-offset-4 ${focus}`
const nearMe = `shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-black px-3 py-2.5 text-sm font-semibold text-white hover:bg-black/80 sm:px-5 ${focus}`

type Menu = 'freebies' | 'whats-on'

function supportsDesktopHover(pointerType: string) {
  return pointerType === 'mouse' && window.matchMedia('(min-width: 80rem) and (hover: hover) and (pointer: fine)').matches
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<Menu | null>(null)
  const headerRef = useRef<HTMLElement>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const freebiesTrigger = useRef<HTMLButtonElement>(null)
  const whatsOnTrigger = useRef<HTMLButtonElement>(null)

  function closeMenus() {
    setOpenMenu(null)
    setMobileOpen(false)
  }

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setOpenMenu(null)
        setMobileOpen(false)
      }
    }
    function onDocumentKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape' && !headerRef.current?.contains(document.activeElement)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onDocumentKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onDocumentKeyDown)
    }
  }, [])

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape') return
    if (openMenu) {
      event.preventDefault()
      setOpenMenu(null)
      const trigger = openMenu === 'freebies' ? freebiesTrigger : whatsOnTrigger
      trigger.current?.focus()
    } else if (mobileOpen) {
      event.preventDefault()
      setMobileOpen(false)
      mobileTrigger.current?.focus()
    }
  }

  function dropdown(id: Menu, label: string, links: typeof freebies) {
    const isOpen = openMenu === id
    const trigger = id === 'freebies' ? freebiesTrigger : whatsOnTrigger

    return (
      <li
        className="relative"
        onPointerEnter={(event) => {
          if (supportsDesktopHover(event.pointerType)) setOpenMenu(id)
        }}
        onPointerLeave={(event) => {
          if (supportsDesktopHover(event.pointerType) &&
              !event.currentTarget.querySelector('ul')?.contains(document.activeElement)) {
            setOpenMenu((current) => current === id ? null : current)
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setOpenMenu((current) => current === id ? null : current)
          }
        }}
      >
        <button
          ref={trigger}
          type="button"
          aria-expanded={isOpen}
          aria-controls={`header-${id}-links`}
          onClick={() => setOpenMenu(isOpen ? null : id)}
          className={`${navLink} w-full cursor-pointer justify-between gap-1.5 text-sm! font-semibold! xl:w-auto`}
        >
          {label}
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
            <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <ul
          id={`header-${id}-links`}
          hidden={!isOpen}
          className="ml-3 space-y-1 border-l border-black/10 py-1 pl-3 xl:absolute xl:left-0 xl:top-full xl:z-50 xl:ml-0 xl:min-w-52 xl:rounded-xl xl:border xl:bg-white xl:p-2 xl:shadow-lg"
        >
          {links.map((item) => (
            <li key={item.href}>
              <Link href={item.href} onNavigate={closeMenus} className={`flex min-h-11 items-center rounded-md px-3 py-2 text-sm whitespace-nowrap hover:bg-black/5 ${focus}`}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </li>
    )
  }

  return (
    <header ref={headerRef} onKeyDown={onKeyDown} className="border-b border-black/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 gap-y-3 px-4 py-4 sm:gap-x-4 sm:px-6 sm:py-5 xl:flex-nowrap xl:justify-between xl:gap-x-6">
        <Link
          href="/"
          onNavigate={closeMenus}
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-md sm:gap-3 xl:flex-none ${focus}`}
          aria-label="Toronto Discounts — Home"
        >
          <Image src="/logo_TDiscounts.png" alt="Toronto Discounts" width={64} height={64} priority className="h-11 w-11 shrink-0 object-contain sm:h-14 sm:w-14" />
          <span className="text-xs font-extrabold leading-tight tracking-tight sm:text-lg">TORONTO DISCOUNTS</span>
        </Link>

        <Link href="/near-me" onNavigate={closeMenus} className={`${nearMe} inline-flex xl:hidden`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">
            <path d="M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          Near Me
        </Link>
        <button
          ref={mobileTrigger}
          type="button"
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileOpen}
          aria-controls="main-navigation"
          onClick={() => {
            setMobileOpen(!mobileOpen)
            setOpenMenu(null)
          }}
          className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/15 hover:bg-black/5 xl:hidden ${focus}`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="h-5 w-5">
            {mobileOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>

        <nav id="main-navigation" aria-label="Main navigation" className={`${mobileOpen ? 'block' : 'hidden'} w-full border-t border-black/10 pt-3 xl:block xl:w-auto xl:border-0 xl:pt-0`}>
          <ul className="flex flex-col gap-1 xl:flex-row xl:items-center xl:gap-7">
            <li><Link href="/deals" onNavigate={closeMenus} className={navLink}>Deals</Link></li>
            {dropdown('freebies', 'Freebies', freebies)}
            {dropdown('whats-on', "What's On", whatsOn)}
            <li><Link href="/guides" onNavigate={closeMenus} className={navLink}>Guides</Link></li>
            <li><Link href="/for-brands" onNavigate={closeMenus} className={navLink}>For Brands</Link></li>
          </ul>
        </nav>

        <Link href="/near-me" onNavigate={closeMenus} className={`${nearMe} hidden xl:inline-flex`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">
            <path d="M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          Near Me
        </Link>
      </div>
    </header>
  )
}
