import {NextResponse} from 'next/server'
import {db,hash,token,sendConfirmation} from '@/lib/newsletter-server'
export const runtime='nodejs'
export async function POST(request:Request) {
 try {
 const input=await request.json()
 const email=typeof input.email==='string'?input.email.trim().toLowerCase():''
 const raw=typeof input.postalCode==='string'?input.postalCode.trim().toUpperCase().replace(/\s/g,''):''
 if(email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)|| !/^[ABCEGHJKLMNPRSTVXY]\d[ABCEGHJKLMNPRSTVWXYZ](?:\d[ABCEGHJKLMNPRSTVWXYZ]\d)?$/.test(raw)||input.consent!==true) return NextResponse.json({message:'Enter a valid email, Canadian postal code and consent.'},{status:400})
 const query='?email=eq.'+encodeURIComponent(email)
 const existing=await db(query+'&select=id,status,confirmation_expires_at')
 const success=()=>NextResponse.json({message:'If eligible, you will receive a confirmation email. Check your inbox.'})
 if(existing[0]?.status==='active') return success()
 if(existing[0]?.status==='pending' && new Date(existing[0].confirmation_expires_at).getTime()>Date.now()-23*3600000) return success()
 const code=token()
 const values={email,postal_code:raw.slice(0,3),status:'pending',consent_at:new Date().toISOString(),consent_version:'1.0',confirmation_token_hash:hash(code),confirmation_expires_at:new Date(Date.now()+86400000).toISOString(),confirmed_at:null,unsubscribed_at:null}
 if(existing[0]) await db(query+'&status=neq.active','PATCH',values)
 else await db('','POST',values)
 try {await sendConfirmation(email,code)} catch(e) {await db(query+'&confirmation_token_hash=eq.'+hash(code),'PATCH',{confirmation_expires_at:new Date(0).toISOString()});throw e}
 return success()
 } catch {return NextResponse.json({message:'Unable to subscribe right now. Please try again later.'},{status:503})}
}
