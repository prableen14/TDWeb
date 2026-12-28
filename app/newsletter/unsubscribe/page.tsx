'use client'
import {useState} from 'react'
export default function Page(){
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 return <main className="mx-auto max-w-xl px-6 py-16"><h1 className="text-3xl font-bold">Unsubscribe from Toronto Discounts</h1><p className="mt-4">Stop receiving our weekly newsletter.</p><button disabled={busy} className="mt-6 rounded-full bg-black px-6 py-3 text-white" onClick={async()=>{setBusy(true);try{const token=new URLSearchParams(window.location.search).get('token');const r=await fetch('/api/newsletter/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})});setMessage((await r.json()).message)}catch{setMessage('Please try again later.')}finally{setBusy(false)}}}>Unsubscribe</button><p role="status" className="mt-4">{message}</p></main>
}
