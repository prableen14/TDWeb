'use client'
import {useState} from 'react'
export default function Preview(){
 const [postal,setPostal]=useState('M5G'),[email,setEmail]=useState(''),[html,setHtml]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 async function run(test:boolean){
 setBusy(true);setMessage('');if(!test)setHtml('')
 try{const r=await fetch('/api/newsletter/'+(test?'test':'preview'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({postalCode:postal,email})});const data=await r.json();if(!r.ok||test)setMessage(data.message);else setHtml(data.html)}catch{setMessage('Request failed.')}finally{setBusy(false)}
 }
 return <main className="mx-auto max-w-3xl px-6 py-12"><h1 className="text-3xl font-bold">Newsletter testing dashboard</h1><p className="mt-2 text-sm">Local development only. Test emails go only to the configured test address.</p><form className="my-6 space-y-4 rounded-2xl border p-5" onSubmit={e=>{e.preventDefault();void run(false)}}><label className="block">Postal code<input required value={postal} onChange={e=>{setPostal(e.target.value);setHtml('')}} className="mt-1 block w-full rounded-xl border p-3 uppercase"/></label><label className="block">Test email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 block w-full rounded-xl border p-3"/></label><div className="flex flex-wrap gap-3"><button disabled={busy} className="rounded-xl bg-black px-5 py-3 text-white">Preview newsletter</button><button type="button" disabled={busy||!email||!html} onClick={()=>void run(true)} className="rounded-xl bg-[#ffcc32] px-5 py-3 font-bold text-black">Send test email</button></div></form><p role="status" className="my-4 font-medium">{busy?'Working…':message}</p>{html&&<iframe title="Email preview" sandbox="" srcDoc={html} className="h-[1000px] w-full rounded-xl border"/>}</main>
}
