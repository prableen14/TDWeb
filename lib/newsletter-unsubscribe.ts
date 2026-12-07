import {db,hash,token} from './newsletter-server'
export async function createUnsubscribeLink(subscriberId:string){
 const origin=process.env.NEWSLETTER_SITE_URL
 if(!origin) throw new Error('Newsletter site URL missing')
 const code=token()
 const rows=await db('?id=eq.'+encodeURIComponent(subscriberId)+'&status=eq.active','PATCH',{unsubscribe_token_hash:hash(code)})
 if(!rows.length) throw new Error('Subscriber not active')
 const link=new URL('/newsletter/unsubscribe',origin)
 link.searchParams.set('token',code)
 return link.toString()
}
// Prototype: rotating this token invalidates older links. Before production,
// replace with persistent signed links or a separate token history table.
