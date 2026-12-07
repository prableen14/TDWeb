'use client'
import Script from 'next/script'
import {useState} from 'react'
export default function NewsletterSignup({mailingAddress}:{mailingAddress?:string}){
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 return <form className="mx-auto mt-6 max-w-lg space-y-4 text-left" onSubmit={async e=>{e.preventDefault();setBusy(true);const data=new FormData(e.currentTarget);try{const r=await fetch('/api/newsletter/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:data.get('email'),postalCode:data.get('postal'),consent:data.get('consent')==='on',botToken:data.get('cf-turnstile-response')})});setMessage((await r.json()).message)}catch{setMessage('Please try again later.')}finally{setBusy(false)}}}>
 <label className="block text-sm font-semibold">Email address<input required name="email" type="email" autoComplete="email" className="mt-1 w-full rounded-xl border border-black/20 bg-white p-3" placeholder="you@example.com"/></label>
 <label className="block text-sm font-semibold">Postal code<input required name="postal" maxLength={7} autoComplete="postal-code" className="mt-1 w-full rounded-xl border border-black/20 bg-white p-3 uppercase" placeholder="M5G"/><span className="block mt-1 font-normal text-black/60">We only store the first three characters.</span></label>
 <label className="flex items-start gap-2 text-sm"><input required name="consent" type="checkbox" className="mt-1"/>I agree to receive weekly promotional emails from Toronto Discounts about local deals, freebies and events. I can unsubscribe anytime.</label>
 <p className="text-xs">Toronto Discounts · {mailingAddress||'Local testing only'} · <a href="mailto:discountstoronto@gmail.com">Contact</a> · <a className="underline" href="/newsletter/privacy">Privacy notice</a></p>{process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY&&<><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive"/><div className="cf-turnstile" data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}/></>}<button disabled={busy} className="w-full rounded-full bg-black p-3 font-semibold text-white disabled:opacity-50">{busy?'Subscribing…':'Subscribe for free'}</button>
 <div role="status" aria-live="polite">{message && (message.startsWith("You're on the list!") ? <div className="rounded-xl border border-green-300 bg-green-50 p-4 text-green-900"><p className="text-lg font-bold">✓ You're on the list!</p><p className="mt-1 text-sm">Thank you for subscribing.</p></div> : <p className="text-sm font-medium text-red-800">{message}</p>)}</div>
 </form>
}
