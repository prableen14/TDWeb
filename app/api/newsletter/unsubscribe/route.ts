import {NextResponse} from 'next/server'
import {verifyUnsubscribeToken} from '@/lib/newsletter-unsubscribe'
import {db,hash} from '@/lib/newsletter-server'
export async function POST(request:Request){
 try {
 const {token}=await request.json()
 if(typeof token!=='string'||token.length>110) return NextResponse.json({message:'Invalid unsubscribe link.'},{status:400})
 const id=verifyUnsubscribeToken(token)
 const filter=id?'?id=eq.'+id:/^[a-f0-9]{64}$/.test(token)?'?unsubscribe_token_hash=eq.'+hash(token):null
 if(!filter)return NextResponse.json({message:'Invalid unsubscribe link.'},{status:400})
 const rows=await db(filter,'PATCH',{status:'unsubscribed',unsubscribed_at:new Date().toISOString(),confirmation_token_hash:null,confirmation_expires_at:null})
 return NextResponse.json({message:rows.length?'You have been unsubscribed.':'Invalid unsubscribe link.'},{status:rows.length?200:400})
 }catch{return NextResponse.json({message:'Please try again later.'},{status:503})}
}
