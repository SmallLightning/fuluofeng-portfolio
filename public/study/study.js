const $=id=>document.getElementById(id),app=$('app'),gate=$('gate'),sync=$('sync')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let Q,s,pick,who='毛概',token='',timer,busy=false,dirty=false
let loginName='',handle=''
async function api(route,body){
 const r=await fetch('/study-api/'+route,{method:'POST',cache:'no-store',headers:{Authorization:handle?'Device '+handle:'Bearer '+token,'X-Study-Name':encodeURIComponent(loginName),'Content-Type':'application/json'},body,keepalive:true,signal:AbortSignal.timeout(18000)})
 if(r.status===409)throw Error('该邀请码已有人占用。如是本人更换设备，请用昵称和邀请码重新登录。')
 if(r.status===429)throw Error('操作比较频繁，请稍等一分钟再试。')
 if(r.status===401&&handle)throw Error('快捷登录已失效，请用昵称和邀请码重新登录。')
 if(!r.ok)throw Error(r.status===401?'个人码无效或已停用，请联系分享人。':'未能连接自习室，请稍后重试。')
 return r.json()
}
function saveState(){
 dirty=true;sync.textContent='正在保存…'
 clearTimeout(timer);timer=setTimeout(flush,680)
}
async function flush(){
 if(busy||!dirty)return
 busy=true;dirty=false;sync.className=''
 try{
  await api('save?course='+course,JSON.stringify(s))
  sync.textContent=dirty?'正在保存…':'已同步 ✓'
 }catch{
  dirty=true;sync.textContent='未同步 · 重试';sync.className='failed'
 }finally{
  busy=false
  if(dirty&&!sync.className)timer=setTimeout(flush,300)
 }
}
sync.onclick=flush
window.addEventListener('online',flush)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
window.addEventListener('beforeunload',e=>{if(dirty||busy){flush();e.preventDefault();e.returnValue=''}})
$('exit').onclick=async()=>{await flush();if(!dirty&&!busy)location.replace(location.pathname)}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})


function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function wrong(){return s.ids.filter((i,k)=>s.a[k]&&s.a[k]!=Q[i].answer)}
function redo(all){if(all&&!confirm("这将清空本轮进度并重新随机排题，确定吗？"))return;s={ids:shuffle(all?Q.map((_,i)=>i):wrong()),a:[],round:all?1:s.round+1};draw()}
function explain(q,v){return '<p class="'+(v==q.answer?'yes':'no')+'">'+(v==q.answer?'回答正确':'需要复习')+'　你的答案 '+v+'　正确答案 '+q.answer+'</p>'+hint(q)+q.opts.map((o,j)=>{let l='ABCDEFG'[j];return '<p><b>'+l+' · '+(q.answer.includes(l)?'正确':'错误')+'</b>　'+esc(o)+'<br>'+esc(q.why[j])+'</p>'}).join('')+'<aside><b>相关知识</b><br>'+esc(q.note)+'</aside>'}

function statusAt(i){return !s.a[i]?'未答':s.a[i]===Q[s.ids[i]].answer?'答对':'答错'}
function pending(from=0){let t=s.ids.length;for(let j=0;j<t;j++){let i=(from+j)%t;if(!s.a[i])return i}return t}
function overview(){
 let pos=s.pos
 app.innerHTML='<article><h2>题目总览 · '+s.ids.length+' 题</h2><div class=tools><header><button id=back>返回原位</button><select aria-label="答题状态"><option>全部</option><option>未答</option><option>答错</option><option>答对</option></select><button id=resume>继续练习</button></header><input type=search placeholder="搜索练习序号、原题号或题干" aria-label="搜索题目"><small id=count></small></div><div id=list></div></article>'
 let input=app.querySelector('input'),sel=app.querySelector('select'),list=app.querySelector('#list')
 app.querySelector('#back').onclick=()=>draw(pos)
 let resume=app.querySelector('#resume')
 if(pending()===s.ids.length)resume.textContent='查看总结'
 resume.onclick=()=>draw(pending(pos))
 function fill(){
 let v=input.value.trim(),n=0
 list.innerHTML=s.ids.map((id,i)=>{let q=Q[id],a=statusAt(i)
 if(sel.selectedIndex&&sel.value!==a||v&&String(i+1)!==v&&String(q.num)!==v&&!q.title.includes(v))return ''
 n++
 return '<button class="entry '+(a==='答对'?'yes':a==='答错'?'no':'')+(pos===i?' active':'')+'" data-i="'+i+'"><small>第 '+(i+1)+' 题 · '+a+' · '+q.type+' · 原卷第 '+q.page+' 页 / '+q.num+' 题</small><br>'+esc(q.title)+'</button>'}).join('')
 app.querySelector('#count').textContent=n?'共 '+n+' 题，点击题干跳转':'没有匹配的题目'
 scrollTo(0,0)}
 list.onclick=e=>{let b=e.target.closest('button');if(b)draw(+b.dataset.i)}
 input.oninput=sel.onchange=fill;fill()
}
function rewardProgress(){
 const done=s.a.filter(Boolean).length,total=s.ids.length
 const combo=s.streak>0&&s.streak%5===0
 if(!combo && done%5 && done!==total)return
 const bar=app.querySelector('.track')
 const tier=combo?Math.min(4,s.streak/5):0
 const label=combo?s.streak+' 连对  ·  '+(done===total?'本轮完成！':['','星火初燃','双星交映','星河流转','繁星满纸'][tier]):done===total?'本轮完成，辛苦啦！':(s.round>1?'已复习 ':'已完成 ')+done+' 题 · '+['稳稳前进！','继续保持！','又前进了五题！','眼睛也歇一会吧'][done/5%4]
 bar.style.setProperty('--at',100*done/total+'%')
 const sparks=Array.from({length:12},(_,i)=>{
  const angle=i*Math.PI/6,r=i%2?22:32
  return '<i style="--x:'+Math.round(r*Math.cos(angle))+'px;--y:'+Math.round(r*Math.sin(angle))+'px">✦</i>'
 }).join('')
 bar.insertAdjacentHTML('beforeend','<strong role="status">✦ '+label+'</strong><div class="comet" aria-hidden="true">✦</div><div class="burst" aria-hidden="true">'+sparks+'</div>')
 if(combo){
  bar.dataset.tier=tier
  for(let j=0;j<tier;j++){
   const arc=document.createElement('div')
   arc.className='orbit'
   arc.setAttribute('aria-hidden','true')
   arc.style.setProperty('--angle',(j%2?-1:1)*(5+4*j)+'deg')
   arc.style.setProperty('--lag',(.14*j)+'s')
   arc.innerHTML='<b>✦</b><b>✦</b>'
   bar.append(arc)
  }
 }
 bar.classList.add('earned')
 setTimeout(()=>{
  bar.classList.remove('earned')
  delete bar.dataset.tier
  bar.querySelectorAll('strong,.comet,.burst,.orbit').forEach(el=>el.remove())
 },2400)
}
function draw(at){
 let t=s.ids.length,done=s.a.filter(Boolean).length,w=wrong(),k=at??s.pos??pending()
 s.pos=k;s.drafts??={};pick=s.a[k]||s.drafts[k]||'';saveState()
 app.innerHTML='<p>'+esc(who)+' · '+(s.round===1?'随机练习':'错题重做 '+(s.round-1))+'　已答 '+done+' / '+t+'　正确率 '+(done?Math.round(100*(done-w.length)/done)+'%':'—')+'</p><div class="rail"><div class="track"><progress aria-label="本轮进度" value="'+done+'" max="'+t+'"></progress></div></div><nav><button id=prev '+(k===0?'disabled':'')+'>上一题</button><button id=all>题目总览</button>'+(k<t-1?'<button id=next>下一题</button>':'')+(k<t?'<button id=jump>'+(done===t?'查看总结':'下一道未答')+'</button>':'')+'</nav>'
 scrollTo(0,0)
 app.querySelector('#prev').onclick=()=>draw(k-1)
 app.querySelector('#all').onclick=overview
 if(k<t-1)app.querySelector('#next').onclick=()=>draw(k+1)
 if(k<t)app.querySelector('#jump').onclick=()=>draw(pending(k+1))
 if(k===t&&done===t){app.insertAdjacentHTML('beforeend','<article><h2>正确率 '+Math.round(100*(t-w.length)/t)+'%　·　错题 '+w.length+'</h2>'+(w.length?'<button class=main onclick="redo(false)">重做这 '+w.length+' 道错题</button> ':'全部答对了！ ')+'<button onclick="redo(true)">重新随机练习</button>'+w.map(i=>'<details><summary>'+esc(Q[i].title)+'</summary>'+explain(Q[i],s.a[s.ids.indexOf(i)])+'</details>').join('')+'</article>');return}
let q=Q[s.ids[k]],m=q.answer.length>1
app.insertAdjacentHTML('beforeend','<article class="question '+(m?'multi':'single')+'"><div class="type">'+'<span class="mark" aria-hidden="true"></span><strong>'+(m?'多选题':'单选题')+'</strong><span class="rule">'+(m?'至少选 2 项':'只选 1 项')+'</span>'+'</div><small>第 '+(k+1)+' 题 · 原卷第 '+q.page+' 页　/　'+q.num+' 题</small><h2>'+esc(q.title)+'</h2>'+q.opts.map((o,j)=>'<button class=opt>'+('ABCDEFG'[j])+'　'+esc(o)+'</button>').join('')+'<footer><small>'+(m?'可多选，选全得分':'请选择一项')+'</small><button class=main disabled>提交答案</button></footer><section></section></article>')
let bs=[...app.querySelectorAll('.opt')],go=app.querySelector('footer button')

function reveal(){
 bs.forEach((b,j)=>{b.disabled=true;b.className='opt '+(q.answer.includes('ABCDEFG'[j])?'yes':pick.includes('ABCDEFG'[j])?'no':'')})
 app.querySelector('section').innerHTML=explain(q,pick)
 go.previousElementSibling.textContent='已作答'
 go.disabled=false;go.textContent=done===t?'查看总结':'下一道未答'
 go.onclick=()=>draw(pending(k+1))
 const bottom=go.cloneNode(true)
 bottom.onclick=go.onclick
 app.querySelector('section').append(bottom)
}
if(s.a[k]){reveal();return}
go.disabled=pick.length<(m?2:1)
bs.forEach((b,i)=>{
 b.classList.toggle('on',pick.includes('ABCDEFG'[i]));b.setAttribute('aria-pressed',b.classList.contains('on'))
 b.onclick=()=>{if(!m)bs.forEach(x=>x.classList.remove('on'));b.classList.toggle('on')
 pick=bs.map((x,j)=>x.classList.contains('on')?'ABCDEFG'[j]:'').join('')
 s.drafts[k]=pick;saveState();go.disabled=pick.length<(m?2:1);go.previousElementSibling.textContent='已选 '+pick.length+' 项';bs.forEach(x=>x.setAttribute('aria-pressed',x.classList.contains('on')))}
})
go.onclick=()=>{
 s.a[k]=pick
 delete s.drafts[k]
 s.streak=pick===q.answer?(s.streak||0)+1:0
 saveState()
 flush()
 done++
 const stats=app.querySelector('p')
 stats.textContent=stats.textContent.split('已答')[0]+'已答 '+done+' / '+t+'　正确率 '+Math.round(100*(done-wrong().length)/done)+'%'
 app.querySelector('progress').value=done
 if(done===t)app.querySelector('#jump').textContent='查看总结'
 reveal()
 celebrate(q,pick)
}
}
function celebrate(q,answer){
 const ok=q.answer===answer
 const hits=[...answer].filter(x=>q.answer.includes(x)).length
 const misses=q.answer.length-hits,extras=answer.length-hits
 const label=ok?(s.round>1?'这道错题，拿下了！':q.answer.length>1?'全部选对！':'答对了！'):
  (hits&&!extras?'方向对了，还差 '+misses+' 项':hits&&!misses?'正确项都找到了，多选了 '+extras+' 项':hits?'已经选对了 '+hits+' 项':'别急，这题可以再练')
 const tip=ok?'这题记下了，继续保持。':(q.title.match(/不正确|不属于|不包括|错误|不是/)?'留意题干中的否定词，再看选项。':hits?'对照下面的解析，看看哪一项容易混淆。':'先看题眼，稍后在错题轮再试一次。')
 const icon=ok?'<circle cx="24" cy="24" r="19"/><path d="M14 24l7 7 14-15"/>':'<path d="M24 40V26C24 15 12 14 6 14Q8 29 24 27M24 23C24 11 35 7 42 7Q42 23 24 23M13 41Q24 35 35 41"/>'
 rewardProgress()
 const section=app.querySelector('article>section')
 const stars=Array.from({length:ok?9:4},(_,i)=>'<i style="--x:'+Math.round(Math.cos(i*2.4)*44)+'px;--y:'+Math.round(Math.sin(i*2.4)*32)+'px;--delay:'+i*36+'ms">✦</i>').join('')
 section.insertAdjacentHTML('afterbegin','<div role="status" class="reward '+(ok?'win':'grow')+'"><div class="emblem"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>'+stars+'</div><div><strong>'+label+'</strong><div>'+tip+'</div></div></div>')
 const article=section.closest('article')
 article.classList.add('submitted')
 const note=article.querySelector('footer small')
 note.className=ok?'verdict win':'verdict grow'
 note.setAttribute('role','status')
 note.textContent=ok?'✓ '+(s.streak>1?s.streak+' 连对！':'答对了！'):'再接再厉'
}
