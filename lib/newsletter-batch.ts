import 'server-only'
import {db} from './newsletter-server'
import {deliveryDb,deliverOne,dailyCapacity} from './newsletter-delivery'
export function weeklyCampaignKey(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
 const get=(type:string)=>Number(parts.find(p=>p.type===type)?.value)
 const date=new Date(Date.UTC(get('year'),get('month')-1,get('day')))
 date.setUTCDate(date.getUTCDate()-((date.getUTCDay()+3)%7))
 return 'weekly-'+date.toISOString().slice(0,10)
}
export async function planBatch(campaignKey=weeklyCampaignKey()){
 const configured=Number(process.env.NEWSLETTER_BATCH_LIMIT||25)
 const limit=Number.isInteger(configured)&&configured>0?Math.min(configured,100):25
 const quota=await dailyCapacity()
 const ids=new Set<string>()
 for(let offset=0;;offset+=500){
 const rows=await deliveryDb('?campaign_key=eq.'+encodeURIComponent(campaignKey)+'&select=subscriber_id&order=id.asc&limit=500&offset='+offset) as {subscriber_id:string}[]
 rows.forEach(r=>ids.add(r.subscriber_id))
 if(rows.length<500)break
 }
 let eligible=0
 const selected:string[]=[]
 for(let offset=0;;offset+=500){
 const rows=await db('?status=eq.active&select=id&order=id.asc&limit=500&offset='+offset) as {id:string}[]
 for(const row of rows)if(!ids.has(row.id)){eligible++;if(selected.length<Math.min(limit,quota.dailyRemaining))selected.push(row.id)}
 if(rows.length<500)break
 }
 return {...quota,campaignKey,limit,eligible,alreadyAttempted:ids.size,selected}
}
// Internal only: no HTTP endpoint or scheduler invokes this function.
// Batch limit is per invocation, not an account-wide daily quota.
export async function runBatch(){
 if(process.env.NEWSLETTER_ENABLE_DELIVERY!=='true')throw new Error('Delivery disabled')
 const plan=await planBatch()
 const results:Record<string,number>={}
 for(const id of plan.selected){
 let status:string
 try{status=await deliverOne(id,plan.campaignKey)}catch{status='error'}
 results[status]=(results[status]||0)+1
 // Stop on uncertain or failed delivery; never retry automatically.
 if(['unknown','failed','error','not_reserved'].includes(status))break
 }
 return {campaignKey:plan.campaignKey,results}
}
