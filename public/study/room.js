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
 moon.title=reading?'切换到晨曦':'切换到星夜'
 moon.querySelector('span').textContent=reading?'晨曦':'星夜'
 const root=document.documentElement
 root.dataset.tone=reading?'night':'dawn'
 const logo=reading?'night':'dawn'
 document.querySelector('.brand img').src='/'+logo+'.svg'
 document.querySelector('link[rel=icon]').href='/'+logo+'-tiny.svg'
}
moon.onclick=()=>{setReading(!reading);changeTheme()}
function changeTheme(){
 if(document.startViewTransition&&motionAllowed())document.startViewTransition(theme).ready.catch(()=>{})
 else theme()
}
theme()
const motionButton=$('studyMotion')
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
function showMotion(){
 const on=motionAllowed()
 motionButton.setAttribute('aria-pressed',String(on))
 motionButton.disabled=reduceMotion.matches
 motionButton.title=reduceMotion.matches?'系统已开启减少动态效果':(on?'关闭':'开启')+'自习室动效'
}
function setMotion(on){
 document.documentElement.classList.toggle('still',!on)
 showMotion()
}
motionButton.onclick=()=>{
 const on=!motionAllowed()
 setMotion(on)
 try{localStorage.setItem('study-motion',on?'on':'off')}catch{}
}
showMotion()
reduceMotion.addEventListener?.('change',showMotion)
window.addEventListener('storage',e=>{
 if(e.key==='study-motion'||!e.key)setMotion(e.newValue!=='off')
 if(e.key==='study-reading'||!e.key)theme()
})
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
const hills='<svg class="range" aria-hidden="true" viewBox="0 0 640 235" fill="currentColor" preserveAspectRatio="none"><path opacity=".13" d="M0 210L92 176 145 166 195 174 251 137 277 143 322 115 370 138 455 112 496 131 570 86 640 93V235H0Z"/><path opacity=".18" d="M0 220L128 191 192 203 271 169 307 174 361 142 414 158 465 147 530 167 640 121V235H0Z"/><path opacity=".31" d="M15 235L284 215 367 193 400 198 466 182 489 190 574 155 640 156V235Z"/></svg>'
const birds='<svg class="birds" viewBox="0 0 178 68" fill="currentColor" aria-hidden="true"><path d="M0 33q14-4 22 5 4-10 20-13-14 5-18 19Q15 34 0 33M70 10q11-3 19 4 5-8 16-9-11 4-15 14Q82 11 70 10M56 56q7-2 12 3 4-7 11-8-8 5-10 11-6-5-13-6M130 26q9 0 11 4 4-6 14-6-9 3-13 10-4-6-12-8"/></svg>'
let changing=false
async function passage(fn,chapter=false){
 if(changing)return
 changing=true
 const root=document.documentElement
 try{
  if(!motionAllowed())return fn()
  if(document.startViewTransition){
   if(chapter)root.classList.add('chapter')
   root.classList.add('passage')
   const transition=document.startViewTransition(fn)
   transition.ready.catch(()=>{})
   await transition.finished
  }else{
   fn()
   if(chapter)app.querySelector('article')?.classList.add('openingPage')
  }
 }finally{changing=false;root.classList.remove('passage','chapter')}
}
function loadingCourse(k,label,p,trigger){
 const dialog=document.createElement('dialog')
 const abort=new AbortController()
 dialog.className='loadingCourse '+k
 dialog.setAttribute('aria-labelledby','courseTitle')
 dialog.innerHTML=`<div class="art"><div class="print"></div><span class="booktitle">${label}</span><i class="seal">${k==='mg'?'温故':'知新'}</i></div>
  <div class="loadBody"><h2 id="courseTitle" role="status">正在打开${label}…</h2>
  <p>${p?.done?'本轮已答 '+p.done+' 题，正在读取练习进度。':'正在准备题目和解析。'}</p>
  <div class="flow"></div><button class="retry main" hidden>重新加载</button><button class="cancel">返回选科</button></div>`
 document.body.append(dialog)
 const show=()=>{if(!dialog.open)dialog.showModal()}
 const delay=setTimeout(show,160)
 const slow=setTimeout(()=>{dialog.querySelector('p').textContent='网络有点慢，仍在读取。也可以返回选科后重试。'},4800)
 let timeout=setTimeout(()=>abort.abort(),45000)
 const progress=bytes=>{
  if(abort.signal.aborted)return
  clearTimeout(timeout)
  timeout=setTimeout(()=>abort.abort(),35000)
  if(bytes){
   clearTimeout(slow)
   dialog.querySelector('p').textContent='正在接收题目和解析，已收到 '+Math.ceil(bytes/1024)+' KB'
  }
 }
 const clear=()=>{clearTimeout(delay);clearTimeout(slow);clearTimeout(timeout)}
 const close=()=>{clear();dialog.close();dialog.remove()}
 let cancelled=false
 const cancel=()=>{cancelled=true;abort.abort();close()}
 dialog.oncancel=e=>{e.preventDefault();cancel()}
 dialog.querySelector('.cancel').onclick=cancel
 dialog.querySelector('.retry').onclick=()=>{close();trigger.click()}
 return {signal:abort.signal,progress,close,fail(message){
  clear()
  if(cancelled)return
  dialog.querySelector('h2').textContent='暂时没能打开'+label
  dialog.querySelector('p').textContent=message
  dialog.querySelector('.flow').hidden=true
  dialog.querySelector('.retry').hidden=false
  show()
 }}
}
function lobby(){
 document.body.classList.add("home")
 clearTimeout(timer);sync.hidden=true;$('switch').hidden=true
 course='';scrollTo(0,0)
 const progress=k=>session.get(k)?.state?.a.filter(Boolean).length??info[k]?.done??0
 const n=progress('mg')+progress('xg')
 const welcome=n?'两科本轮已答 '+n+' 题，按自己的节奏继续吧。':'先从一道题开始，慢慢找到节奏。'
 app.innerHTML=`
  <section class="greeting">
   <div class="vista"><div class="orb"></div>${hills}<div class="ink"></div>${birds}</div>
   <div class="hello"><h1>今天学哪一科？</h1><p>${welcome}</p></div>
  </section>
  <div class="shelf courses"></div>
  <div class="account"><small>${esc(info.name||'自习室')}　#${esc(info.tag)}</small>
   <button id="rename">${info.name?'修改昵称':'设置昵称'}</button>
  </div>
  <form id="nick" hidden><input aria-label="昵称" required maxlength="16" placeholder="昵称，不用真实姓名"><button class="main">保存昵称</button></form>
  <p id="feedback" role="status">两科进度分开保存。换设备请用昵称和原邀请码登录。</p>`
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
  const ex=typeof examSummary==='function'?examSummary(k):null
  const b=document.createElement('div')
  b.className='book '+k
  const action=!p?'开始练习':p.done===p.total?'回顾本轮':'继续练习'
  const progressText=p?(p.round>1?'错题本 · ':'已答 ')+p.done+' / '+p.total:'尚未开始'
  const examLabel=!ex?'考前模拟 · 70+30':ex.submitted?`考前模拟 · ${ex.score?.total??0}分`:`继续模拟 · ${ex.done}/${ex.total}`
  b.innerHTML=`
   <button type="button" class="bookMain">
    <div class="art"><div class="print"></div>
     <span class="booktitle">${label}</span><span class="bookmeta">共 ${total} 题</span>
     <i class="seal" aria-hidden="true">${k==='mg'?'温故':'知新'}</i>
    </div>
    <div class="desc"><div>${long}</div><progress max="${p?.total||total}" value="${p?.done||0}"></progress>
     <div class="pair"><small>${progressText}</small><strong>${action}　→</strong></div>
    </div>
   </button>
   <div class="bookLinks">
    <button type="button" class="examEntry">${examLabel}</button>
    <span class="linkSep" aria-hidden="true">·</span>
    <button type="button" class="meetEntry">会议专题（X大/全会）</button>
   </div>`
  const openCourse=async(mode,trigger)=>{
    if(opening||changing)return
    b.classList.add('entering')
    opening=true;$('feedback').textContent='正在打开'+label+'…'
    const loading=session.has(k)?null:loadingCourse(k,label,p,trigger)
    try{
      const result=session.get(k)||await api('open?course='+k,undefined,loading.signal,loading.progress)
      loading?.close()
      const restored=!!result.state
      course=k;who=label;Q=result.questions;hint=result.hint||makeHints(Q)
      s=result.state||{ids:shuffle(Q.map((_,i)=>i)),a:[],round:1}
      session.set(k,{state:s,questions:Q,hint})
      await passage(()=>{
       document.body.classList.remove('home')
       $('switch').hidden=false
       if(mode==='exam'){
        sync.hidden=true
        startExam(false)
       }else if(mode==='meetings'){
        sync.hidden=true
        openMeetings()
       }else{
        if(typeof examPause==='function')examPause()
        sync.hidden=false
        draw(p&&p.done===p.total?s.ids.length:s.pos)
        if(restored){clearTimeout(timer);dirty=false;sync.textContent='已同步 ✓'}
       }
      },true)
    }catch(err){
      if(loading?.signal.aborted)loading.fail('长时间没有收到数据，请检查网络后重新加载。')
      else loading?.fail(err.message)
      if($('feedback'))$('feedback').textContent=loading?'点击课程即可重新打开。':err.message
    }finally{opening=false;b.classList.remove('entering')}
  }
  const mainBtn=b.querySelector('.bookMain')
  const examBtn=b.querySelector('.examEntry')
  const meetBtn=b.querySelector('.meetEntry')
  mainBtn.onclick=()=>openCourse('practice',mainBtn)
  examBtn.onclick=()=>openCourse('exam',examBtn)
  meetBtn.onclick=()=>openCourse('meetings',meetBtn)
  app.querySelector('.courses').append(b)
 }
}
$('switch').onclick=async()=>{
 if(opening)return
 if(typeof examPause==='function')examPause()
 await flush()
 if(dirty||busy){sync.textContent='保存后再切换';return}
 if(session.has(course))session.get(course).state=s
 await passage(lobby)
}
