import 'server-only'
import {db} from './newsletter-server'
import {curateNewsletter} from './newsletter-curation'
import {renderNewsletter} from './newsletter-email'
import {createUnsubscribeLink} from './newsletter-unsubscribe'
export async function deliveryDb(query:string,method='GET',body?:unknown){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY
 if(!url||!key)throw new Error('Database not configured')
 const r=await fetch(url+'/rest/v1/newsletter_deliveries'+query,{method,headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'})
 if(!r.ok)throw new Error('Delivery database request failed: '+r.status)
 return r.json()
}
export function dailyLimit(){
 const n=Number(process.env.NEWSLETTER_DAILY_LIMIT||300)
 if(!Number.isSafeInteger(n)||n<1)throw new Error('Invalid daily quota')
 return n
}
export async function dailyCapacity(){
 const start=new Date();start.setUTCHours(0,0,0,0)
 let used=0
 for(let offset=0;;offset+=500){
 const rows=await deliveryDb('?select=id&created_at=gte.'+encodeURIComponent(start.toISOString())+'&order=id.asc&limit=500&offset='+offset)
 used+=rows.length
 if(rows.length<500)break
 }
 const limit=dailyLimit()
 return {dailyLimit:limit,dailyUsed:used,dailyRemaining:Math.max(0,limit-used)}
}
async function reserve(subscriberId:string,campaignKey:string){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY
 if(!url||!key)throw new Error('Database not configured')
 const r=await fetch(url+'/rest/v1/rpc/reserve_newsletter_delivery',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({p_subscriber:subscriberId,p_campaign:campaignKey,p_limit:dailyLimit()}),cache:'no-store'})
 if(!r.ok)throw new Error('Reservation failed')
 return r.json()
}
// Deliberately not exposed by any route or scheduler. Production enablement requires review.
export async function deliverOne(subscriberId:string,campaignKey:string){
 if(process.env.NEWSLETTER_ENABLE_DELIVERY!=='true')throw new Error('Delivery disabled')
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(campaignKey)||!/^[a-f0-9-]{36}$/i.test(subscriberId))throw new Error('Invalid delivery identifiers')
 const origin=process.env.NEWSLETTER_SITE_URL,key=process.env.BREVO_API_KEY,from=process.env.NEWSLETTER_FROM_EMAIL,address=process.env.NEWSLETTER_MAILING_ADDRESS
 if(!origin||!key||!from||!address||!origin.startsWith('https://'))throw new Error('Production sender configuration incomplete')
 const query='?id=eq.'+subscriberId+'&status=eq.active'
 const [subscriber]=await db(query+'&select=id,email,postal_code')
 if(!subscriber)return 'skipped'
 const result=await curateNewsletter(subscriber.postal_code)
 if(!result.location||!(result.items.length+result.worthTrip.length+result.national.length))return 'skipped'
 const unsubscribe=await createUnsubscribeLink(subscriberId)
 const html=renderNewsletter(result,origin,unsubscribe,address)
 // Unique constraint prevents concurrent or repeated attempts for the same campaign.
 const [reservation]=await reserve(subscriberId,campaignKey)
 if(!reservation)return 'not_reserved'
 const update=(status:string,extra:object={})=>deliveryDb('?id=eq.'+reservation.id,'PATCH',{status,updated_at:new Date().toISOString(),...extra})
 if(!(await db(query+'&select=id')).length){await update('skipped');return 'skipped'}
 let response:Response
 try{
 response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':key,'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),body:JSON.stringify({sender:{email:from,name:process.env.NEWSLETTER_FROM_NAME||'Toronto Discounts'},to:[{email:subscriber.email}],subject:'Your weekly Toronto Discounts finds',htmlContent:html})})
 }catch{await update('unknown');return 'unknown'}
 if(!response.ok){const status=response.status>=500?'unknown':'failed';await update(status);return status}
 const payload=await response.json().catch(()=>({}))
 await update('accepted',{provider_message_id:typeof payload.messageId==='string'?payload.messageId:null})
 await db(query,'PATCH',{last_sent_at:new Date().toISOString()})
 return 'accepted'
}
