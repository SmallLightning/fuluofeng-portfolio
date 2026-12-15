import studyPage from './study-page.js'
const dayMs=86400000, offset=8*3600000, shards=8
const headers={'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
const reply=(status,body={})=>new Response(JSON.stringify(body),{status,headers})
const bucket=(day,i)=>'wind_v1_'+(day%30)+'_'+i
const queues=new Map(), quotas=new Map()
function limit(key,n){
 const now=Date.now()
 if(quotas.size>2048)quotas.clear()
 let q=quotas.get(key)
 if(!q||q.end<=now){q={end:now+60000,count:0};quotas.set(key,q)}
 return ++q.count>n
}
function valid(x){
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
 return Array.isArray(x)&&x.length===8&&x.slice(0,2).every(s=>typeof s==='string'&&uuid.test(s))&&
 ['','kernel','dream','jinyi'].includes(x[2])&&Number.isInteger(x[3])&&x[3]>=0&&x[3]<=dayMs&&
 ['jade','night','dusk','dawn'].includes(x[4])&&['desktop','mobile'].includes(x[5])&&
 Array.isArray(x[6])&&x[6].length===16&&x[6].every(i=>Number.isInteger(i)&&i>=0&&i<=999)&&
 Number.isInteger(x[7])&&x[7]>=0&&x[7]<=99999
}
async function classroom(request,url){
 const path=url.pathname
 if(request.method!=='POST'||url.protocol!=='https:'||request.headers.get('Origin')!==url.origin)return reply(403)
 if(!['/study-api/setup','/study-api/remember','/study-api/forget','/study-api/open','/study-api/save','/study-api/room','/study-api/name'].includes(path))return reply(404)
 const kv=new EdgeKV({namespace:'windeye'})
 const read=k=>kv.get('mg1_'+k,{type:'text'})
 const auth=request.headers.get('Authorization')||''
 if(path==='/study-api/setup'){
   if(!/^Bearer [A-Za-z0-9_-]{32,128}$/.test(auth)||limit('study-admin',30))return reply(403)
   const secret=await kv.get('admin_secret',{type:'text'})
   if(!secret||auth!=='Bearer '+secret)return reply(403)
   const k=url.searchParams.get('part')
   if(!/^(codes|x?q[0-5])$/.test(k))return reply(400)
   const value=await request.text()
   if(value.length>95000||!Array.isArray(JSON.parse(value)))return reply(400)
   await kv.put('mg1_'+k,value)
   return reply(200,{ok:true})
 }
 const digest=async value=>{
   const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
   return Array.from(new Uint8Array(buf),v=>v.toString(16).padStart(2,'0')).join('')
 }
 const device=(request.headers.get('Cookie')||'').match(/(?:^|; *)__Secure-study=([a-f0-9]{64})(?:;|$)/)?.[1]
 const cookie=(value,age,body)=>new Response(JSON.stringify(body),{headers:{...headers,
   'Set-Cookie':'__Secure-study='+value+'; Path=/study-api/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict'}})
 if(path==='/study-api/forget'){
   if(device)await kv.put('mg1_d'+await digest(device),'{}')
   return cookie('',0,{ok:true})
 }
 const shortcut=/^Device [a-f0-9]{32}$/.test(auth)
 let id,record
 if(shortcut&&device){
   record=JSON.parse(await read('d'+await digest(device))||'{}')
   if(record.handle!==auth.slice(7)||!(record.exp>Date.now()))return reply(401)
   id=record.id
 }else if(/^Bearer [a-f0-9]{32}$/.test(auth))id=await digest(auth.slice(7))
 else return reply(401)
 if(limit('study'+id,150))return reply(429)
 const codes=JSON.parse(await read('codes')||'[]')
 if(!codes.includes(id))return reply(401)
 const current=await read('n'+id)||''
 if(shortcut&&record.name!==current)return reply(401)
 if(current&&!shortcut&&request.headers.get('X-Study-Name')!==encodeURIComponent(current)){
   if(limit('nick'+id,8))return reply(429)
   return reply(409)
 }
 if(path==='/study-api/remember'){
   if(!current||shortcut)return reply(400)
   const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('')
   const secret=random(32),handle=random(16)
   await kv.put('mg1_d'+await digest(secret),JSON.stringify({id,handle,name:current,exp:Date.now()+30*dayMs}))
   return cookie(secret,2592000,{handle})
 }
 if(path==='/study-api/name'){
   const name=(await request.text()).trim()
   if(!/^[\p{L}\p{N}_· -]{1,16}$/u.test(name))return reply(400)
   if(shortcut)return reply(403)
   await kv.put('mg1_n'+id,name)
   return reply(200,{ok:true})
 }
 if(path==='/study-api/room'){
   const [mg,xg]=await Promise.all(['s','xs'].map(k=>read(k+id)))
   function progress(raw){
     if(!raw)return null
     const {a,ids,round}=JSON.parse(raw)
     return {done:a.filter(Boolean).length,total:ids.length,round}
   }
   return reply(200,{name:current,tag:id.slice(0,6).toUpperCase(),mg:progress(mg),xg:progress(xg)})
 }
 const subject=url.searchParams.get('course')??'mg'
 if(!['mg','xg'].includes(subject))return reply(400)
 const prefix=subject==='xg'?'x':'',size=prefix?532:511
 const key=prefix+'s'+id
 if(path==='/study-api/open'){
   const [state,...pages]=await Promise.all([key,...Array.from({length:6},(_,i)=>prefix+'q'+i)].map(read))
   if(pages.some(x=>!x))return reply(503)
   const questions=pages.flatMap(v=>JSON.parse(v))
   if(questions.length!==size)return reply(503)
   return reply(200,{questions,state:JSON.parse(state||'null')})
 }
 const text=await request.text()
 if(text.length>20000)return reply(413)
 const s=JSON.parse(text)
 const {ids,a,unsure=[]}=s
 if(!Array.isArray(s.ids)||!s.ids.length||s.ids.length>size||new Set(s.ids).size!==s.ids.length||
    !s.ids.every(n=>Number.isInteger(n)&&n>=0&&n<size)||!Array.isArray(s.a)||s.a.length>s.ids.length||
    !Array.isArray(unsure)||unsure.length>ids.length||new Set(unsure).size!==unsure.length||
    !unsure.every(k=>Number.isInteger(k)&&k>=0&&k<ids.length&&a[k])||
    !Number.isInteger(s.round)||s.round<1||!Number.isInteger(s.pos)||s.pos<0||s.pos>s.ids.length||
    !s.drafts||typeof s.drafts!=='object'||![...s.a,...Object.values(s.drafts)].every(v=>v===null||typeof v==='string'&&/^[A-G]{0,7}$/.test(v)))return reply(400)
 await kv.put('mg1_'+key,JSON.stringify({ids:s.ids,a:s.a,drafts:s.drafts,round:s.round,pos:s.pos,unsure}))
 return reply(200,{ok:true})
}
async function handle(request){
 const url=new URL(request.url),path=url.pathname
 if(path==='/study'||path==='/study/'||path==='/study/index.html'){
  if(!['GET','HEAD'].includes(request.method))return reply(405)
  if(url.protocol!=='https:'||path!=='/study/'){
   return new Response(null,{status:307,headers:{Location:'https://fuluofeng.me/study/'+url.search,'Cache-Control':'no-store'}})
  }
  return new Response(request.method==='HEAD'?null:studyPage,{headers:{
   'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'
  }})
 }
 if(path.startsWith('/study-api/'))return classroom(request,url)
 if(path==='/admin')return new Response(null,{status:302,headers:{Location:'/admin/'}})
 if(!['/wind/day','/wind/collect','/wind/status'].includes(path))return reply(404)
 const kv=new EdgeKV({namespace:'windeye'})
 const get=key=>kv.get(key,{type:'text'})
 const now=Date.now(),today=Math.floor((now+offset)/dayMs)
 const setup=async()=>{
   const secret=await get('admin_secret')
   return typeof secret==='string'&&/^[A-Za-z0-9_-]{32,128}$/.test(secret)?secret:null
 }
 if(path==='/wind/status')return reply(200,{version:1,ready:!!(await setup())})
 if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||url.protocol!=='https:')return reply(403)
 if(path==='/wind/day'){
   const auth=request.headers.get('Authorization')||''
   if(!/^Bearer [A-Za-z0-9_-]{32,128}$/.test(auth))return reply(401)
   if(limit('admin',120))return reply(429)
   const secret=await setup()
   if(!secret)return reply(503)
   let diff=secret.length^(auth.length-7)
   for(let i=0;i<128;i++)diff|=(secret.charCodeAt(i)||0)^(auth.charCodeAt(i+7)||0)
   if(diff)return reply(401)
   const day=Number(url.searchParams.get('d'))
   if(!Number.isInteger(day)||day>today||day<=today-30)return reply(400)
   const parts=await Promise.all(Array.from({length:shards},(_,i)=>get(bucket(day,i))))
   const rows=[]
   for(const part of parts){
     const data=part&&JSON.parse(part)
     if(data&&data.day===day)rows.push(...Object.values(data.tabs))
   }
   return reply(200,{day,rows,now})
 }
 if(!/^text\/plain\b/i.test(request.headers.get('Content-Type')||'')||Number(request.headers.get('Content-Length'))>512)return reply(400)
 const raw=await request.text()
 if(raw.length>512)return reply(400)
 let x
 try{x=JSON.parse(raw)}catch{return reply(400)}
 if(!valid(x))return reply(400)
 const [id,sid,game,ms,theme,device,counters,seq]=x
 if(limit('all',600)||limit(id,40))return reply(429)
 if(!await setup())return reply(503)
 // Per-instance serialization. KV is eventually consistent across regions.
 const key=bucket(today,parseInt(sid.slice(0,2),16)%shards)
 const task=(queues.get(key)||Promise.resolve()).catch(()=>{}).then(async()=>{
   const value=await get(key)
   let data=value&&JSON.parse(value)
   if(!data||data.day!==today)data={day:today,tabs:{}}
   const prev=data.tabs[sid]
   if(prev&&prev.seq>=seq)return
   data.tabs[sid]={id,game,ms,theme,device,counters,seq,t:now,first:prev?prev.first:now}
   const str=JSON.stringify(data)
   if(str.length>95000)throw Error('bucket full')
   await kv.put(key,str)
 })
 queues.set(key,task)
 try{await task}finally{if(queues.get(key)===task)queues.delete(key)}
 return reply(200,{ok:true})
}
export default {async fetch(request){try{return await handle(request)}catch{return reply(503,{error:'unavailable'})}}}
