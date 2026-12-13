(()=>{
 if(location.protocol!=='https:'||!crypto.randomUUID)return
 const pref='windeye-consent-v1',key='windeye-id-v1'
 const nowDay=()=>Math.floor((Date.now()+28800000)/86400000)
 const game=({'kernel.html':'kernel',dream:'dream',jinyi:'jinyi'})[location.pathname.split('/')[1]]||''
 let active=false
 const works=['kernel','dream','jinyi','ink','water','notice','proxima','geo']
 function consent(){
  const v=JSON.parse(localStorage.getItem(pref)||'null')
  return v&&Date.now()-v.at<2592000000?v.choice:null
 }
 function choose(choice){
   localStorage.setItem(pref,JSON.stringify({choice,at:Date.now()}))
   if(!choice)localStorage.removeItem(key);else if(active&&!localStorage[key]){location.reload();return}
   if(choice&&!active)start()
   document.querySelector('#wind-prompt')?.remove()
 }
 function ask(){
   if(document.getElementById('wind-prompt'))return
   const box=document.createElement('aside')
   box.id='wind-prompt'
   box.setAttribute('aria-label','匿名统计选择')
   box.style.cssText='position:fixed;bottom:14px;left:14px;z-index:9990;width:min(350px,92vw);padding:16px 18px;color:#16483e;background:#fffef9;border:1px solid #b5dfce;border-radius:16px;font:14px/1.65 system-ui;box-shadow:0 8px 42px #143f3829;text-align:left'
   box.innerHTML='<b>愿意帮助我改进作品集吗？</b><p style="font:inherit;color:inherit;margin:6px 0 12px">同意后，风眼会用浏览器随机标识统计浏览、点击、设备类型、主题和游戏活跃时长，统计窗口 30 天。可在页脚撤回，拒绝不影响体验。</p>'
   for(const [title,choice] of [['允许统计',true],['不参与',false]]){
     const b=document.createElement('button')
     b.textContent=title
     b.style.cssText='color:#076855;background:#e5f7ef;padding:6px 14px;border-radius:6px;margin-right:9px;font:inherit;cursor:pointer;border:none'
     b.onclick=()=>choose(choice);box.append(b)
   }
   document.body.append(box)
 }
 function start(){
   if(active||!consent())return
   active=true
   const id=localStorage[key]||=crypto.randomUUID()
   const tab=crypto.randomUUID(),counts=Array(16).fill(0)
   const theme=document.documentElement.dataset.tone||'jade'
   const device=matchMedia('(pointer:coarse)').matches?'mobile':'desktop'
   let seq=0,day=nowDay(),ms=0,prev=performance.now(),until=0,visible=!document.hidden
   function tick(){
     const now=performance.now()
     if(day!==nowDay()){ms=0;counts.fill(0);day=nowDay();prev=now}
     if(visible&&game)ms+=Math.max(0,Math.min(until,now)-prev)
     prev=now
   }
   function pulse(){
     if(!consent()||localStorage[key]!==id)return
     tick()
     navigator.sendBeacon('/wind/collect',JSON.stringify([id,tab,game,Math.round(ms),theme,device,counts,++seq]))
   }
   if(game)for(const name of ['pointerdown','keydown','touchstart','wheel','pointermove']){
     addEventListener(name,e=>{
       if(!e.isTrusted||document.hidden||name==='pointermove'&&!e.buttons)return
       tick();until=prev+60000
     },{capture:true,passive:true})
   }
   document.addEventListener('visibilitychange',()=>{tick();visible=!document.hidden;pulse()})
   addEventListener('pagehide',pulse)
   setInterval(()=>{if(!document.hidden)pulse()},20000)
   if(visible)pulse()
   if(game)return
   function record(w,action){
     const idx=works.indexOf(w)
     if(idx<0)return
     tick();counts[2*idx+action]++;pulse()
   }
   const modal=document.querySelector('dialog')
   let last
   function detail(){
     const w=modal.open?modal.dataset.art:null
     if(w&&last!==w)record(w,0)
     last=w
   }
   new MutationObserver(detail).observe(modal,{attributes:true,attributeFilter:['open','data-art']})
   detail()
   document.addEventListener('click',e=>{
     const link=e.target.closest('a[href]')
     const item=link&&projects.find(p=>p.url&&new URL(p.url,location.href).href===link.href)
     if(item)record(item.id,1)
   },true)
   document.addEventListener('play',e=>{
     if(e.target.tagName==='VIDEO'&&modal.dataset.art==='ink'&&!e.target.dataset.logged){
       e.target.dataset.logged='1';record('ink',1)
     }
   },true)
 }
 try{
   if(!game){
     const btn=document.createElement('button')
     btn.textContent='统计偏好';btn.style.cssText='font:inherit;color:inherit;background:none;border:0;cursor:pointer'
     btn.onclick=ask;document.querySelector('footer').append(btn)
     if(consent()===null)setTimeout(()=>{if(consent()===null&&!document.querySelector('dialog[open]'))ask()},4000)
   }
   if(consent())start()
 }catch{}
})()
