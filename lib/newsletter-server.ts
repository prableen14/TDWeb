import {createHash, randomBytes} from 'node:crypto'
export const hash = (s:string) => createHash('sha256').update(s).digest('hex')
export const token = () => randomBytes(32).toString('hex')
export async function db(query:string, method='GET', body?:unknown) {
 const key=process.env.SUPABASE_SECRET_KEY
 const url=process.env.SUPABASE_URL
 if(!key || !url) throw new Error('Database not configured')
 const response=await fetch(url+'/rest/v1/newsletter_subscribers'+query,{method,headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'})
 if(!response.ok) throw new Error('Database request failed')
 return response.json()
}
export async function sendConfirmation(email:string, code:string) {
 const origin=process.env.NEWSLETTER_SITE_URL
 if(!origin || !process.env.BREVO_API_KEY || !process.env.NEWSLETTER_FROM_EMAIL) throw new Error('Email not configured')
 const link=new URL('/newsletter/confirm',origin)
 link.searchParams.set('token',code)
 const response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:process.env.NEWSLETTER_FROM_NAME||'Toronto Discounts',email:process.env.NEWSLETTER_FROM_EMAIL},to:[{email}],subject:'Confirm your Toronto Discounts subscription',textContent:'Confirm your subscription to Toronto Discounts: '+link.toString()+'\nIf you did not request this, ignore this email.'})})
 if(!response.ok) throw new Error('Email delivery failed')
}
