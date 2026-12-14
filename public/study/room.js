const subjects={mg:['毛概',511,'毛泽东思想和中国特色社会主义理论体系概论'],xg:['习概',532,'习近平新时代中国特色社会主义思想概论']}
let info,course='',hint,opening=false
const session=new Map()
const pref='flf-appearance-v2'
function readPrefs(){
 try{return JSON.parse(localStorage.getItem(pref))||{}}catch{return {}}
}
const moon=$('reading')
let reading=false
function setReading(on){
 reading=on
 try{localStorage.setItem('study-reading',on?'on':'off')}catch{}
}
function theme(){
 try{reading=localStorage.getItem('study-reading')==='on'}catch{}
 moon.setAttribute('aria-pressed',String(reading))
 moon.title=reading?'退出星夜阅读，恢复原主题':'开启星夜阅读'

 const data=readPrefs(),hour=new Date().getHours()
 const manual=['jade','dawn','dusk','night'].includes(data.manual)?data.manual:'jade'
 const t=reading?'night':data.follow?(hour<5||hour>=20?'night':hour<9?'dawn':hour<17?'jade':'dusk'):manual
 const root=document.documentElement
 root.dataset.tone=t
 try{root.classList.toggle('still',localStorage.getItem('flf-cycle-motion')==='off')}catch{}
 $('theme').value=reading?'night':data.follow?'auto':t
 const logo=t==='jade'?'bolt':t
 document.querySelector('.brand img').src='/'+logo+'.svg'
 document.querySelector('link[rel=icon]').href='/'+(t==='jade'?'tiny':t+'-tiny')+'.svg'
}
$('theme').onchange=e=>{
 const v=e.target.value
 setReading(false)
 try{localStorage.setItem(pref,JSON.stringify({...readPrefs(),follow:v==='auto',manual:v==='auto'?'jade':v}))}catch{}
 changeTheme()
}
moon.onclick=()=>{setReading(!reading);changeTheme()}
function changeTheme(){
 if(document.startViewTransition&&!document.documentElement.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(theme).ready.catch(()=>{})
 else theme()
}
theme()
setInterval(theme,60000)
window.addEventListener('storage',theme)
gate.onsubmit=async e=>{
 e.preventDefault()
 const tip=$('tip'),button=gate.querySelector('button')
 const text=$('code').value.trim().toLowerCase()
 const match=text.match(/(?:^|\s)([a-f0-9]{32})$/)
 if(!match){tip.textContent='粘贴 32 位个人码或收到的整条邀请。';return}
 token=match[1];button.disabled=true;tip.textContent='正在核对个人码…'
 try{
  info=await api('room')
  $('code').value=''
  document.querySelector('.welcome').hidden=true
  $('panel').hidden=false
  lobby()
 }catch(err){tip.textContent=err.message;tip.className='error';button.disabled=false}
}
function lobby(){
 clearTimeout(timer);sync.hidden=true;$('switch').hidden=true
 course='';scrollTo(0,0)
 app.innerHTML='<div class="room"><div class="profile"><small>自习室识别号　#'+esc(info.tag)+'</small><h1>'+esc(info.name||'今天学哪一科？')+'</h1><button id="rename">'+(info.name?'修改昵称':'设置昵称')+'</button></div><form id="nick" hidden><input aria-label="昵称" required maxlength="16" placeholder="昵称，不用真实姓名"><button class="main">保存昵称</button></form><div class="courses"></div><p id="feedback" role="status">两科进度分开保存。昵称用于显示，换设备仍用原个人码。</p></div>'
 $('rename').onclick=()=>{$('nick').hidden=!$('nick').hidden;$('nick').elements[0].value=info.name;$('nick').elements[0].focus()}
 $('nick').onsubmit=async e=>{
  e.preventDefault()
  const name=$('nick').elements[0].value.trim()
  if(!/^[\p{L}\p{N}_· -]{1,16}$/u.test(name)){$('feedback').textContent='请用 1–16 位汉字、字母、数字或简单分隔符。';return}
  if(opening)return
  opening=true
  try{await api('name',name);info.name=name;lobby()}catch(err){$('feedback').textContent=err.message}
  finally{opening=false}
 }
 for(const [k,[label,total,long]] of Object.entries(subjects)){
  const saved=session.get(k)?.state
  const p=saved?{round:saved.round,total:saved.ids.length,done:saved.a.filter(Boolean).length}:info[k]
  const b=document.createElement('button');b.className='subject '+k
  b.innerHTML='<div class="land"><strong>'+label+'</strong><span>'+total+' 题</span></div><div class="subjectbody"><div>'+long+'</div><progress value="'+(p?.done||0)+'" max="'+(p?.total||total)+'"></progress><div class="pair"><small>'+(p?(p.round>1?'错题 · ':'已答 ')+p.done+' / '+p.total:'尚未开始')+'</small><b>'+(p?'继续练习':'开始练习')+'　→</b></div></div>'
  b.onclick=async()=>{
    if(opening)return
    opening=true;$('feedback').textContent='正在打开'+label+'…'
    try{
      const result=session.get(k)||await api('open?course='+k)
      const restored=!!result.state
      course=k;who=label;Q=result.questions;hint=result.hint||makeHints(Q)
      s=result.state||{ids:shuffle(Q.map((_,i)=>i)),a:[],round:1}
      session.set(k,{state:s,questions:Q,hint})
      sync.hidden=false;$('switch').hidden=false
      draw()
      if(restored){clearTimeout(timer);dirty=false;sync.textContent='已同步 ✓'}
    }catch(err){$('feedback').textContent=err.message}
    finally{opening=false}
  }
  app.querySelector('.courses').append(b)
 }
}
$('switch').onclick=async()=>{
 if(opening)return
 await flush()
 if(dirty||busy){sync.textContent='保存后再切换';return}
 session.get(course).state=s
 lobby()
}
