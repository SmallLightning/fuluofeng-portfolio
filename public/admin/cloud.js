const veil=$('veil'),gate=$('gate'),loader=$('loader'),statusText=$('status')
const cache=new Map()
let token='',busy=false
function sky(){
 const canvas=$('gust'),ctx=canvas.getContext('2d')
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 function frame(t){
   if(veil.classList.contains('out'))return
   let w=innerWidth,h=innerHeight,r=Math.min(2,devicePixelRatio)
   if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}
   ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h)
   for(let side of [-1,1]){
    ctx.save();ctx.translate(w/2,h*.37);ctx.scale(side*w/1300,side*h/800)
    for(let i=0;i<30;i++){
      ctx.beginPath();ctx.moveTo(760,95+i*6)
      ctx.bezierCurveTo(370,530-i*12+45*Math.sin(t/3000),315,-310+i*12,151,-88)
      ctx.strokeStyle=i%12===0?'#c490375f':'#09b49422';ctx.lineWidth=i%12===0?1.6:1;ctx.stroke()
    }
    ctx.restore()
   }
   for(let i=1;i<=76;i++){
     let x=(w*(i*.618%1)+t*.006)%w,y=h*(.5+.27*Math.sin(6*x/w+i%4)+.07*Math.sin(i+t/3100))
     if(Math.abs(x-w/2)<175)continue
     const size=(.6+.4*Math.sin(i+t/500))*(i%4?3:8)
     ctx.save();ctx.translate(x,y);ctx.scale(size,size)
     ctx.fillStyle=i%3?'#16997caa':'#d09a3add';ctx.beginPath()
     ctx.moveTo(0,-1);for(let j=0;j<4;j++){ctx.quadraticCurveTo(0,0,1,0);ctx.rotate(Math.PI/2)}ctx.fill();ctx.restore()
   }
   if(!still)requestAnimationFrame(frame)
 }
 if(!veil.classList.contains('out'))frame(0)
}
function showLoader(){
 if(veil.classList.contains('out')){veil.classList.remove('out');sky()}
 gate.hidden=true;loader.hidden=false;loader.className='wait';statusText.textContent='正在验证管理权限'
}
function login(message){
 gate.hidden=false;loader.hidden=true;statusText.textContent=message
 $('password').focus()
}
async function cloud(progress){
 const end=Math.floor((Date.now()+28800000)/86400000),start=end-days+1
 const list=[],pending=[]
 for(let day=end;day>=start;day--){
   if(day<end&&cache.has(day))list.push(cache.get(day))
   else pending.push(day)
 }
 async function read(day){
   const r=await fetch('/wind/day?d='+day,{method:'POST',headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(13000)})
   if(!r.ok)throw Error(({401:'管理密钥不正确',503:'KV 暂不可用或管理密钥尚未设置',429:'请求频繁，稍后再试'})[r.status]||'统计接口未就绪')
   const data=await r.json()
   if(day<end)cache.set(day,data)
   list.push(data)
   if(progress){
    loader.className='';$('loadfill').style.width=100*list.length/days+'%'
    statusText.textContent='正在汇总访问记录　'+list.length+' / '+days+' 天'
   }
 }
 await read(pending.shift())
 while(pending.length)await Promise.all(pending.splice(0,3).map(read))
 const n=days===1?24:days,all=new Set(),online=new Set(),groups=Array.from({length:n},()=>new Set())
 const d={start:start*86400-28800,pv:Array(n).fill(0),games:{},works:{},themes:{},devices:{},signals:{}}
 const now=Math.max(...list.map(x=>x.now))
 for(const {rows,day} of list)for(const row of rows){
   const {id,game,theme,device,ms,t,first,counters}=row
   if(now-t<60000)online.add(id)
   if(game){
     if(ms){const g=d.games[game]??=[0,0];g[0]++;g[1]+=ms}
     continue
   }
   const i=days===1?Math.floor((first+28800000)/3600000)%24:day-start
   all.add(id);groups[i].add(id);d.pv[i]++
   d.themes[theme]=(d.themes[theme]||0)+1
   d.devices[device]=(d.devices[device]||0)+1
   Object.keys(titles).forEach((w,j)=>{
     const a=d.works[w]??=[0,0];a[0]+=counters[2*j];a[1]+=counters[2*j+1]
   })
 }
 return {...d,uv:all.size,online:online.size,line:groups.map(s=>s.size)}
}
gate.onsubmit=e=>{e.preventDefault();token=$('password').value.trim();$('password').value='';render(true)}
$('logout').onclick=()=>location.reload()
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
sky()
fetch('/wind/status',{signal:AbortSignal.timeout(8500)}).then(r=>r.json()).then(x=>login(x.ready?'请输入管理密钥':'请先在 windeye 中配置 admin_secret')).catch(()=>login('暂时无法连接统计服务'))
