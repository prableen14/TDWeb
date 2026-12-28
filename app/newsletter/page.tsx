import {notFound} from 'next/navigation'
import {newsletterOpen} from '@/lib/newsletter-public'
import NewsletterSignup from '@/components/NewsletterSignup'
export const metadata={title:'Weekly Toronto Newsletter',description:'Get Toronto freebies, deals, pop-ups and events in your inbox.',alternates:{canonical:'/newsletter'}}
export default function Page(){if(!newsletterOpen())notFound();return <main className="mx-auto max-w-3xl px-6 py-16"><section className="rounded-3xl bg-[#fff1cc] p-8 text-center"><h1 className="text-4xl font-bold">The best finds near you.</h1><p className="mt-4">Sign up for local freebies, deals and events delivered to your inbox.</p><NewsletterSignup mailingAddress={process.env.NEWSLETTER_MAILING_ADDRESS}/><p className="mt-4 text-xs">Questions? Contact discountstoronto@gmail.com.</p></section></main>}
