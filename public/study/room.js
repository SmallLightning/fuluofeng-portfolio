const subjects={mg:['毛概',511,'毛泽东思想和中国特色社会主义理论体系概论'],xg:['习概',532,'习近平新时代中国特色社会主义思想概论']}
let info,course='',hint,opening=false
const session=new Map()
const moon=$('reading')
let reading=false
function setReading(on){
 reading=on
 try{localStorage.setItem('study-reading',on?'on':'off')}catch{}
}
function theme(){
 try{reading=localStorage.getItem('study-reading')==='on'}catch{}
 moon.setAttribute('aria-pressed',String(reading))
 moon.title=reading?'切换到宣纸':'切换到星夜'
 moon.querySelector('span').textContent=reading?'宣纸':'星夜'
 const root=document.documentElement
 root.dataset.tone=reading?'night':'paper'
 try{root.classList.toggle('still',localStorage.getItem('flf-cycle-motion')==='off')}catch{}
 const logo=reading?'night':'dawn'
 document.querySelector('.brand img').src='/'+logo+'.svg'
 document.querySelector('link[rel=icon]').href='/'+logo+'-tiny.svg'
}
moon.onclick=()=>{setReading(!reading);changeTheme()}
function changeTheme(){
 if(document.startViewTransition&&!document.documentElement.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(theme).ready.catch(()=>{})
 else theme()
}
theme()
window.addEventListener('storage',theme)
const savedKey='study-device-v1'
let recent
try{recent=JSON.parse(localStorage.getItem(savedKey))}catch{}
if(recent?.expires>Date.now()&&/^[a-f0-9]{32}$/.test(recent.handle)){
 $('recent').hidden=false
 $('quick').textContent='以「'+recent.name+'」继续练习　→'
}
async function remember(){
 try{
  const r=await api('remember')
  localStorage.setItem(savedKey,JSON.stringify({name:info.name,handle:r.handle,expires:Date.now()+30*86400000}))
  $('trust').checked=false
  $('feedback').textContent='这台设备已记住你，下次点昵称就能进入。'
 }catch{$('feedback').textContent='已登录，暂时未能记住此设备。下次请用昵称和邀请码进入。'}
}
$('forget').onclick=async()=>{
 try{
  await api('forget')
  localStorage.removeItem(savedKey)
  $('recent').hidden=true
  $('tip').textContent='已移除快捷登录。'
 }catch{$('tip').textContent='移除失败，请稍后再试。'}
}
$('quick').onclick=()=>enter(true)
gate.onsubmit=e=>{e.preventDefault();enter(false)}
async function enter(quick){
 if(opening)return
 const tip=$('tip')
 handle=quick?recent.handle:''
 loginName=quick?'':$('identity').value.trim()
 if(!quick){
  const match=$('code').value.trim().toLowerCase().match(/(?:^|\s)([a-f0-9]{32})$/)
  if(!match){tip.textContent='粘贴 32 位个人码或收到的整条邀请。';return}
  token=match[1]
 }
 opening=true
 tip.textContent='正在核对…'
 try{
  info=await api('room')
  loginName=info.name
  $('code').value=''
  document.querySelector('.welcome').hidden=true
  $('panel').hidden=false
  lobby()
  if(!quick&&$('trust').checked){
   if(info.name)await remember()
   else $('rename').click()
  }
 }catch(err){
  tip.textContent=err.message;tip.className='error'
  if(err.message.includes('占用'))$('identity').focus()
 }finally{opening=false}
}
function lobby(){
 clearTimeout(timer);sync.hidden=true;$('switch').hidden=true
 course='';scrollTo(0,0)
 const progress=k=>session.get(k)?.state?.a.filter(Boolean).length??info[k]?.done??0
 const n=progress('mg')+progress('xg')
 const welcome=n?'两科本轮已答 '+n+' 题，按自己的节奏继续吧。':'先从一道题开始，慢慢找到节奏。'
 app.innerHTML='<div class="room"><div class="profile"><small>自习室识别号　#'+esc(info.tag)+'</small><h1>'+esc(info.name||'今天学哪一科？')+'</h1><p class="welcomeNote">✦　'+welcome+'</p><button id="rename">'+(info.name?'修改昵称':'设置昵称')+'</button></div><form id="nick" hidden><input aria-label="昵称" required maxlength="16" placeholder="昵称，不用真实姓名"><button class="main">保存昵称</button></form><div class="courses"></div><p id="feedback" role="status">两科进度分开保存。换设备请用昵称和原邀请码登录。</p></div>'
 $('rename').onclick=()=>{
  if(handle){$('feedback').textContent='修改昵称前，请退出并用昵称和原邀请码登录。';return}
 $('nick').hidden=!$('nick').hidden;$('nick').elements[0].value=info.name;$('nick').elements[0].focus()}
 $('nick').onsubmit=async e=>{
  e.preventDefault()
  const name=$('nick').elements[0].value.trim()
  if(!/^[\p{L}\p{N}_· -]{1,16}$/u.test(name)){$('feedback').textContent='请用 1–16 位汉字、字母、数字或简单分隔符。';return}
  if(opening)return
  opening=true
  try{await api('name',name);info.name=loginName=name;lobby();if($('trust').checked)await remember()}catch(err){$('feedback').textContent=err.message}
  finally{opening=false}
 }
 for(const [k,[label,total,long]] of Object.entries(subjects)){
  const saved=session.get(k)?.state
  const p=saved?{round:saved.round,total:saved.ids.length,done:saved.a.filter(Boolean).length}:info[k]
  const b=document.createElement('button');b.className='subject '+k
  b.innerHTML='<div class="land"><svg class="breeze" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 40Q120 136 278 47T450 60"/><path d="M-10 57Q130 125 280 56T450 68"/></svg><i aria-hidden="true">✦</i><strong>'+label+'</strong><span>'+total+' 题</span></div><div class="subjectbody"><div>'+long+'</div><progress value="'+(p?.done||0)+'" max="'+(p?.total||total)+'"></progress><div class="pair"><small>'+(p?(p.round>1?'错题 · ':'已答 ')+p.done+' / '+p.total:'尚未开始')+'</small><b>'+(p?'继续练习':'开始练习')+' <span>→</span></b></div></div>'
  b.onclick=async()=>{
    if(opening)return
    b.classList.add('entering')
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
    finally{opening=false;b.classList.remove('entering')}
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
