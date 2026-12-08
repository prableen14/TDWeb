export function postalPrefix(value:string){
 const raw=value.trim().toUpperCase().replace(/\s/g,'')
 return /^[ABCEGHJKLMNPRSTVXY]\d[ABCEGHJKLMNPRSTVWXYZ](?:\d[ABCEGHJKLMNPRSTVWXYZ]\d)?$/.test(raw)?raw.slice(0,3):null
}
export async function lookupPostal(value:string):Promise<{lat:number;lng:number}|null>{
 const prefix=postalPrefix(value)
 if(!prefix)return null
 // Only send the three-character prefix, never the email or full postal code.
 try{
 const r=await fetch('https://api.zippopotam.us/CA/'+encodeURIComponent(prefix),{signal:AbortSignal.timeout(5000),next:{revalidate:86400}})
 if(!r.ok)return null
 const data=await r.json()
 const place=data.places?.[0]
 if(!place)return null
 const lat=Number(place.latitude),lng=Number(place.longitude)
 return Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180?{lat,lng}:null
 }catch{return null}
}
export function distanceKm(a:{lat:number;lng:number},b:{lat:number;lng:number}){
 const rad=Math.PI/180
 const x=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lng-a.lng)*rad/2)**2
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,x)))
}
