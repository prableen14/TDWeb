import {NextResponse} from 'next/server'
import {authorized} from '@/lib/newsletter-admin'
import {runBatch} from '@/lib/newsletter-batch'
export const runtime='nodejs'
export const maxDuration=300
export async function POST(request:Request){
 if(!authorized(request))return new NextResponse(null,{status:401})
 if(process.env.NEWSLETTER_ENABLE_DELIVERY!=='true'||process.env.NEWSLETTER_ENABLE_SCHEDULE!=='true')return NextResponse.json({message:'Schedule disabled'},{status:403})
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Toronto',weekday:'short',hour:'numeric',hourCycle:'h23'}).formatToParts(new Date())
 const day=parts.find(p=>p.type==='weekday')?.value
 const hour=Number(parts.find(p=>p.type==='hour')?.value)
 if(!['Thu','Fri','Sat'].includes(day||'')||hour<10||hour>=18)return NextResponse.json({message:'Outside delivery window'})
 try{return NextResponse.json(await runBatch())}catch{return NextResponse.json({message:'Batch stopped'},{status:503})}
}
