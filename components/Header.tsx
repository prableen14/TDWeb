import Link from "next/link";
import Image from "next/image";

const navigation = [
  {href: '/deals', label: 'Deals'},
  {href: '/freebies', label: 'Freebies'},
  {href: '/birthday-freebies', label: 'Birthday Freebies'},
  {href: '/events', label: 'Events'},
  {href: '/pop-ups', label: 'Pop-Ups'},
  {href: '/food', label: 'Food'},
  {href: '/guides', label: 'Guides'},
  {href: '/for-brands', label: 'For Brands'},
]

export default function Header() {
  return (
    <header className="border-b border-black/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">

        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 sm:gap-3" aria-label="Toronto Discounts — Home"
        >
          <Image src="/logo_TDiscounts.png" alt="Toronto Discounts" width={64} height={64} priority className="h-11 w-11 shrink-0 object-contain sm:h-14 sm:w-14" />
          <span className="text-sm font-extrabold leading-tight tracking-tight sm:text-lg">TORONTO DISCOUNTS</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-3 text-sm xl:flex">
          {navigation.map((item) => <Link key={item.href} href={item.href} className={item.href === '/for-brands' ? 'font-semibold whitespace-nowrap hover:underline' : 'whitespace-nowrap hover:underline'}>{item.label}</Link>)}
        </nav>

        <Link href="/near-me" className="shrink-0 whitespace-nowrap rounded-full bg-black px-3 py-2.5 text-sm font-semibold text-white sm:px-5">
          📍 Near Me
        </Link>

      </div>
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 pb-4 text-sm xl:hidden">
        {navigation.map((item) => <Link key={item.href} href={item.href} className="whitespace-nowrap hover:underline">{item.label}</Link>)}
      </nav>
    </header>
  );
}
