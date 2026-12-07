import 'server-only'
export function newsletterOpen(){
 return process.env.NODE_ENV==='development'||(process.env.NEWSLETTER_PUBLIC_SIGNUP==='true'&&Boolean(process.env.NEWSLETTER_MAILING_ADDRESS&&process.env.TURNSTILE_SECRET_KEY&&process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY))
}
export async function verifyBot(token:unknown){
 if(process.env.NODE_ENV==='development'&&!process.env.TURNSTILE_SECRET_KEY)return true
 if(typeof token!=='string'||!token||token.length>2048||!process.env.TURNSTILE_SECRET_KEY)return false
 const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:process.env.TURNSTILE_SECRET_KEY,response:token}),signal:AbortSignal.timeout(5000)})
 if(!response.ok)return false
 const result=await response.json()
 return result.success===true
}
