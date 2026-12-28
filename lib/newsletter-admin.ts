import 'server-only'
import {timingSafeEqual} from 'node:crypto'
export function authorized(request:Request){
 const secret=process.env.NEWSLETTER_ADMIN_SECRET
 if(!secret||secret.length<32)return false
 const actual=Buffer.from(request.headers.get('authorization')||'')
 const expected=Buffer.from('Bearer '+secret)
 return actual.length===expected.length&&timingSafeEqual(actual,expected)
}
