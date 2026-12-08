import {NextResponse} from 'next/server'
import {deliveryDb} from '@/lib/newsletter-delivery'
import {planBatch} from '@/lib/newsletter-batch'
export async function GET(){
 if(process.env.NODE_ENV!=='development')return new NextResponse(null,{status:404})
 try{
 const [history,plan]=await Promise.all([deliveryDb('?select=id,campaign_key,status,created_at,updated_at&order=created_at.desc&limit=50'),planBatch()])
 const {campaignKey,limit,eligible,alreadyAttempted,selected,dailyLimit,dailyUsed,dailyRemaining}=plan
 return NextResponse.json({history,plan:{campaignKey,limit,eligible,alreadyAttempted,dailyLimit,dailyUsed,dailyRemaining,planned:selected.length}},{headers:{'Cache-Control':'no-store'}})
 }catch{return NextResponse.json({message:'Delivery history unavailable. Check that newsletter-delivery.sql has been run.'},{status:503})}
}
