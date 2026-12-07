import {createHmac,timingSafeEqual} from 'node:crypto'
function signature(id:string){
 const secret=process.env.NEWSLETTER_UNSUBSCRIBE_SECRET
 if(!secret||secret.length<32)throw new Error('Unsubscribe secret missing')
 return createHmac('sha256',secret).update('unsubscribe:v1:'+id).digest('hex')
}
export function verifyUnsubscribeToken(token:string){
 const [id,sig,...rest]=token.split('.')
 if(rest.length||!/^[a-f0-9-]{36}$/i.test(id||'')||!/^[a-f0-9]{64}$/.test(sig||''))return null
 return timingSafeEqual(Buffer.from(sig,'hex'),Buffer.from(signature(id),'hex'))?id:null
}
export async function createUnsubscribeLink(subscriberId:string){
 const origin=process.env.NEWSLETTER_SITE_URL
 if(!origin)throw new Error('Newsletter site URL missing')
 const link=new URL('/newsletter/unsubscribe',origin)
 link.searchParams.set('token',subscriberId+'.'+signature(subscriberId))
 return link.toString()
}
