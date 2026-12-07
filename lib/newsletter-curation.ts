import {sanityClient} from '@/sanity/lib/sanity'
import {distanceKm,lookupPostal} from './newsletter-location'
export type Find={_id:string;title:string;slug:string;type:string;summary?:string;imageUrl?:string;startDate?:string;endDate?:string;featured?:boolean;tags?:string[];venues?:{name?:string;lat?:number;lng?:number}[]}
export async function curateNewsletter(postal:string){
 const location=await lookupPostal(postal)
 if(!location)return {location:null,items:[],worthTrip:[],national:[],radius:0}
 const now=new Date(),end=new Date(now.getTime()+7*86400000)
 const finds=await sanityClient.withConfig({perspective:'published'}).fetch<Find[]>(`*[_type=="find" && defined(slug.current) && (!defined(endDate)||dateTime(endDate)>=dateTime($now)) && (!defined(startDate)||dateTime(startDate)<=dateTime($end))] | order(featured desc, _createdAt desc)[0...1000]{_id,title,"slug":slug.current,type,summary,"imageUrl":coalesce(image.asset->url,brand->image.asset->url,locations[0]->image.asset->url),startDate,endDate,featured,tags,"venues":locations[]->{name,"lat":location.lat,"lng":location.lng}}`,{now:now.toISOString(),end:end.toISOString()})
 const national=finds.filter(f=>f.tags?.some(t=>['canada-wide','nationwide'].includes(t.toLowerCase().trim()))).slice(0,4)
 const nationalIds=new Set(national.map(f=>f._id))
 const ranked=finds.filter(f=>!nationalIds.has(f._id)).flatMap(f=>{
 const distances=(f.venues||[]).filter(v=>typeof v?.lat==='number'&&typeof v?.lng==='number'&&Number.isFinite(v.lat)&&Number.isFinite(v.lng)).map(v=>distanceKm(location,{lat:v.lat!,lng:v.lng!}))
 return distances.length?[{...f,distance:Math.min(...distances)}]:[]
 }).sort((a,b)=>a.distance-b.distance)
 const radius=[10,25,50].find(r=>ranked.filter(f=>f.distance<=r).length>=6)||50
 const items=ranked.filter(f=>f.distance<=radius).slice(0,8)
 const ids=new Set(items.map(f=>f._id))
 const worthTrip=ranked.filter(f=>f.featured&&f.distance<=100&&!ids.has(f._id)).slice(0,3)
 return {location,radius,items,worthTrip,national}
}
