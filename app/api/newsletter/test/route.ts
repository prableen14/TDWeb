import {NextResponse} from 'next/server'
import {curateNewsletter} from '@/lib/newsletter-curation'
import {postalPrefix} from '@/lib/newsletter-location'
import {renderNewsletter} from '@/lib/newsletter-email'
export async function POST(request:Request){
 if(process.env.NODE_ENV!=='development')return new NextResponse(null,{status:404})
 try{
 const {postalCode,email}=await request.json()
 const allowed=(process.env.NEWSLETTER_TEST_EMAIL||process.env.NEWSLETTER_FROM_EMAIL||'').trim().toLowerCase()
 if(typeof email!=='string'||!allowed||email.trim().toLowerCase()!==allowed||typeof postalCode!=='string'||!postalPrefix(postalCode))return NextResponse.json({message:'Use the configured test email and a valid postal code.'},{status:400})
 const origin=process.env.NEWSLETTER_SITE_URL
 const key=process.env.BREVO_API_KEY,from=process.env.NEWSLETTER_FROM_EMAIL
 if(!origin||!key||!from)return NextResponse.json({message:'Newsletter environment variables are missing.'},{status:503})
 const result=await curateNewsletter(postalCode)
 if(!result.location)return NextResponse.json({message:'Postal code lookup failed.'},{status:400})
 const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':key,'Content-Type':'application/json'},body:JSON.stringify({sender:{email:from,name:process.env.NEWSLETTER_FROM_NAME||'Toronto Discounts'},to:[{email:allowed}],subject:'[TEST] Your weekly Toronto Discounts finds',htmlContent:renderNewsletter(result,origin)})})
 if(!r.ok){const error=await r.json().catch(()=>({}));const code=typeof error.code==='string'?error.code.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,80):'';return NextResponse.json({message:'Brevo rejected the test (HTTP '+r.status+(code?', '+code:'')+').'},{status:502})}
 return NextResponse.json({message:'Brevo accepted your test email. Check your inbox and spam folder.'})
 }catch{return NextResponse.json({message:'Test email failed.'},{status:503})}
}
