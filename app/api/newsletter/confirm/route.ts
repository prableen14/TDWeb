import {NextResponse} from 'next/server'
import {db,hash} from '@/lib/newsletter-server'
export async function POST(request:Request) {
 try {
 const {token}=await request.json()
 if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token)) return NextResponse.json({message:'Invalid link.'},{status:400})
 const rows=await db('?confirmation_token_hash=eq.'+hash(token)+'&status=eq.pending&confirmation_expires_at=gt.'+encodeURIComponent(new Date().toISOString()),'PATCH',{status:'active',confirmed_at:new Date().toISOString(),confirmation_token_hash:null,confirmation_expires_at:null})
 return NextResponse.json({message:rows.length?'Subscription confirmed!':'This link is expired or already used.'},{status:rows.length?200:400})
 } catch {return NextResponse.json({message:'Please try again later.'},{status:503})}
}
