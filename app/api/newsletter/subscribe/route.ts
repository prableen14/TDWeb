import {NextResponse} from 'next/server'
import {db} from '@/lib/newsletter-server'
import {newsletterOpen,verifyBot} from '@/lib/newsletter-public'
import {lookupPostal} from '@/lib/newsletter-location'
export const runtime='nodejs'
export async function POST(request:Request) {
 try {
 if(!newsletterOpen())return new NextResponse(null,{status:404})
 const input=await request.json()
 if(!await verifyBot(input.botToken))return NextResponse.json({message:'Please complete the security check.'},{status:400})
 const email=typeof input.email==='string'?input.email.trim().toLowerCase():''
 const raw=typeof input.postalCode==='string'?input.postalCode.trim().toUpperCase().replace(/\s/g,''):''
 if(email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)|| !/^[ABCEGHJKLMNPRSTVXY]\d[ABCEGHJKLMNPRSTVWXYZ](?:\d[ABCEGHJKLMNPRSTVWXYZ]\d)?$/.test(raw)||input.consent!==true) return NextResponse.json({message:'Enter a valid email, Canadian postal code and consent.'},{status:400})
 const query='?email=eq.'+encodeURIComponent(email)
 const existing=await db(query+'&select=id,status')
 const success=()=>NextResponse.json({message:"You're on the list! Thank you for subscribing."})
 if(existing[0]?.status==='active') return success()
 const location=await lookupPostal(raw)
 const values={latitude:location?.lat??null,longitude:location?.lng??null,email,postal_code:raw.slice(0,3),status:'active',consent_at:new Date().toISOString(),consent_version:'1.1',confirmation_token_hash:null,confirmation_expires_at:null,confirmed_at:null,unsubscribed_at:null,unsubscribe_token_hash:null}
 if(existing[0]) await db(query+'&status=neq.active','PATCH',values)
 else {
 try {await db('','POST',values)} catch(error) {
 const concurrent=await db(query+'&select=status')
 if(concurrent[0]?.status!=='active') throw error
 }
 }
 return success()
 } catch {return NextResponse.json({message:'Unable to subscribe right now. Please try again later.'},{status:503})}
}
