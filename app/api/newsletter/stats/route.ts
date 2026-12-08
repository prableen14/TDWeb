import {NextResponse} from 'next/server'
import {db} from '@/lib/newsletter-server'
export async function GET(){
 if(process.env.NODE_ENV!=='development')return new NextResponse(null,{status:404})
 try{
 const counts={total:0,active:0,pending:0,unsubscribed:0}
 const postal:Record<string,number>={}
 for(let offset=0;;offset+=500){
 const rows=await db('?select=id,status,postal_code&order=id.asc&limit=500&offset='+offset) as {status:string;postal_code:string}[]
 for(const row of rows){counts.total++;if(row.status==='active'){counts.active++;postal[row.postal_code]=(postal[row.postal_code]||0)+1}else if(row.status==='pending')counts.pending++;else if(row.status==='unsubscribed')counts.unsubscribed++}
 if(rows.length<500)break
 }
 return NextResponse.json({...counts,postal:Object.entries(postal).sort((a,b)=>b[1]-a[1])},{headers:{'Cache-Control':'no-store'}})
 }catch{return NextResponse.json({message:'Unable to load subscriber statistics.'},{status:503})}
}
