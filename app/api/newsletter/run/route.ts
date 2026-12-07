import {NextResponse} from 'next/server'
import {authorized} from '@/lib/newsletter-admin'
import {runBatch,weeklyCampaignKey} from '@/lib/newsletter-batch'
export const runtime='nodejs'
export const maxDuration=300
export async function POST(request:Request){
 if(!authorized(request))return new NextResponse(null,{status:401})
 if(process.env.NEWSLETTER_ENABLE_DELIVERY!=='true')return NextResponse.json({message:'Delivery disabled'},{status:403})
 try{
 const body=await request.json()
 if(body.confirm!==weeklyCampaignKey())return NextResponse.json({message:'Confirm the current campaign key.'},{status:400})
 return NextResponse.json(await runBatch())
 }catch{return NextResponse.json({message:'Batch stopped. Review delivery history before retrying.'},{status:503})}
}
