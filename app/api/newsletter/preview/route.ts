import {renderNewsletter} from '@/lib/newsletter-email'
import {NextResponse} from 'next/server'
import {postalPrefix} from '@/lib/newsletter-location'
import {curateNewsletter} from '@/lib/newsletter-curation'
export async function POST(request:Request){
 if(process.env.NODE_ENV!=='development')return new NextResponse(null,{status:404})
 try{
 const {postalCode}=await request.json()
 if(typeof postalCode!=='string'||!postalPrefix(postalCode))return NextResponse.json({message:'Enter a valid Canadian postal code.'},{status:400})
 const result=await curateNewsletter(postalCode)
 return NextResponse.json({...result,html:renderNewsletter(result,process.env.NEWSLETTER_SITE_URL||'http://localhost:3000')})
 }catch{return NextResponse.json({message:'Unable to generate preview.'},{status:503})}
}
