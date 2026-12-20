import {createClient} from 'npm:@supabase/supabase-js@2.49.8'
import webpush from 'npm:web-push@3.6.7'
import {pending,pushAllowed} from './rules.mjs'

const serverKey=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}').default||Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const db=createClient(Deno.env.get('SUPABASE_URL')!,serverKey,{auth:{persistSession:false,autoRefreshToken:false}})
const origin='https://gerardmejia26.github.io'
const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type, x-mochi-device','cache-control':'no-store'}
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers})
const hex=(bytes:Uint8Array)=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
const hash=async (s:string)=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))))
const unwrap=({data,error}:any)=>{if(error)throw new Error('DB');return data}
async function config(){
 let row=unwrap(await db.from('mochi_config').select('*').eq('id',1).single())
 if(!row.vapid){
  unwrap(await db.from('mochi_config').update({vapid:webpush.generateVAPIDKeys()}).eq('id',1).is('vapid',null))
  row=unwrap(await db.from('mochi_config').select('*').eq('id',1).single())
 }
 return row
}
async function notify(device:any,keys:any,slot:string){
 if(!pushAllowed(device.subscription))return false
 const req=webpush.generateRequestDetails(device.subscription,JSON.stringify({slot}),{
  TTL:180,urgency:'normal',vapidDetails:{...keys,subject:origin+'/Mi-mochi/'}
 })
 const h=new Headers(req.headers);h.delete('content-length')
 const r=await fetch(req.endpoint,{method:'POST',headers:h,body:req.body,redirect:'error',signal:AbortSignal.timeout(9000)})
 if([404,410].includes(r.status))unwrap(await db.from('mochi_devices').update({subscription:null}).eq('digest',device.digest))
 return r.ok
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST')return reply({},405)
 try{
  const raw=await req.text()
  if(raw.length>1500000)return reply({},413)
  const body=JSON.parse(raw),action=body.action
  if(action==='tick'){
   const supplied=req.headers.get('x-mochi-cron')
   if(!supplied)return reply({},403)
   const cfg=await config()
   if(supplied!==cfg.cron_key)return reply({},403)
   const now=new Date()
   unwrap(await db.from('mochi_invites').delete().lt('expires',now.toISOString()))
   const rows=unwrap(await db.from('mochi_devices').select('digest,subscription,last_slot,mochi_books(data)').not('subscription','is',null))
   let sent=0,failed=0
   for(const d of rows){
    try{
     const slot=pending(d.mochi_books.data||{},now)
     if(!slot||d.last_slot===slot)continue
     const claimed=unwrap(await db.from('mochi_devices').update({last_slot:slot}).eq('digest',d.digest).or('last_slot.is.null,last_slot.neq.'+slot).select('digest'))
     if(claimed.length){if(await notify(d,cfg.vapid,slot))sent++;else failed++}
    }catch{failed++}
   }
   return reply({sent,failed},failed?502:200)
  }
  if(req.headers.get('origin')!==origin)return reply({},403)
  const key=req.headers.get('x-mochi-device')||''
  if(!/^[a-f0-9]{64}$/.test(key))return reply({},401)
  const digest=await hash(key)
  if(action==='claim'){
   if(!/^[a-f0-9]{32}$/.test(body.code))return reply({},400)
   const ok=unwrap(await db.rpc('mochi_claim',{code_hash:await hash(body.code),device_hash:digest}))
   return ok?reply({ok:true}):reply({},401)
  }
  const device=unwrap(await db.from('mochi_devices').select('*').eq('digest',digest).maybeSingle())
  if(!device)return reply({},401)
  const book=device.book
  if(action==='invite'){
   const code=hex(crypto.getRandomValues(new Uint8Array(16)))
   unwrap(await db.from('mochi_invites').insert({digest:await hash(code),book,expires:new Date(Date.now()+600000).toISOString()}))
   return reply({code})
  }
  if(action==='disconnect'){
   unwrap(await db.from('mochi_devices').delete().eq('digest',digest))
   return reply({ok:true})
  }
  if(action==='push-key')return reply({key:(await config()).vapid.publicKey})
  if(action==='test-supplements'){
   if(!device.subscription)return reply({sent:false})
   return reply({sent:await notify(device,(await config()).vapid,'test')})
  }
  if(action==='subscribe'||action==='unsubscribe'){
   const subscription=action==='subscribe'?body.subscription:null
   if(action==='subscribe'&&!pushAllowed(subscription))return reply({},400)
   unwrap(await db.from('mochi_devices').update({subscription}).eq('digest',digest))
   return reply({ok:true})
  }
  if(!['read','write'].includes(action))return reply({},400)
  if(action==='read'&&Number.isSafeInteger(body.rev)&&body.rev>=0){
   const current=unwrap(await db.from('mochi_books').select('rev').eq('id',book).single())
   if(current.rev===body.rev)return reply(current)
  }
  const row=unwrap(await db.from('mochi_books').select('rev,data').eq('id',book).single())
  if(action==='read')return reply({rev:row.rev,data:body.rev===row.rev?undefined:row.data})
  if(body.rev!==row.rev)return reply({conflict:true})
  if(body.data?.schema!=='atlas-2027-v1'||!Array.isArray(body.data.meds)||!body.data.daily)return reply({},400)
  const updated=unwrap(await db.from('mochi_books').update({rev:row.rev+1,previous:row.data,data:body.data,changed:new Date().toISOString()}).eq('id',book).eq('rev',row.rev).select('rev'))
  return reply(updated[0]||{conflict:true})
 }catch{return reply({},500)}
})
