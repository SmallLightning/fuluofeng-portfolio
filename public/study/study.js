const $=id=>document.getElementById(id),app=$('app'),gate=$('gate'),sync=$('sync')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let Q,s,pick,who='毛概',token='',timer,busy=false,dirty=false
async function api(route,body){
 const r=await fetch('/study-api/'+route,{method:'POST',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body,keepalive:true,signal:AbortSignal.timeout(18000)})
 if(!r.ok)throw Error(r.status===401?'个人码无效或已停用，请联系分享人。':'未能连接自习室，请稍后重试。')
 return r.json()
}
gate.onsubmit=async e=>{
 e.preventDefault()
 const tip=$('tip'),button=gate.querySelector('button')
 token=$('code').value.trim().toLowerCase()
 if(!/^[a-f0-9]{32}$/.test(token)){tip.textContent='请只粘贴 32 位个人码。';return}
 button.disabled=true;tip.textContent='正在读取题库和个人进度…'
 try{
  const result=await api('open')
  Q=result.questions
  s=result.state||{ids:shuffle(Q.map((_,i)=>i)),a:[],round:1}
  $('code').value=''
  document.querySelector('.welcome').hidden=true
  $('panel').hidden=false
  draw()
  if(result.state){clearTimeout(timer);dirty=false;sync.textContent='已同步 ✓'}
 }catch(err){tip.textContent=err.message;tip.className='error';button.disabled=false}
}
function saveState(){
 dirty=true;sync.textContent='正在保存…'
 clearTimeout(timer);timer=setTimeout(flush,350)
}
async function flush(){
 if(busy||!dirty)return
 busy=true;dirty=false;sync.className=''
 try{
  await api('save',JSON.stringify(s))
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
function explain(q,v){return '<p class="'+(v==q.answer?'yes':'no')+'">'+(v==q.answer?'回答正确':'需要复习')+'　你的答案 '+v+'　正确答案 '+q.answer+'</p>'+q.opts.map((o,j)=>{let l='ABCDEFG'[j];return '<p><b>'+l+' · '+(q.answer.includes(l)?'正确':'错误')+'</b>　'+esc(o)+'<br>'+esc(q.why[j])+'</p>'}).join('')+'<aside><b>相关知识</b><br>'+esc(q.note)+'</aside>'}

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
function draw(at){
 let t=s.ids.length,done=s.a.filter(Boolean).length,w=wrong(),k=at??s.pos??pending()
 s.pos=k;s.drafts??={};pick=s.a[k]||s.drafts[k]||'';saveState()
 app.innerHTML='<p>'+esc(who)+' · '+(s.round===1?'随机练习':'错题重做 '+(s.round-1))+'　已答 '+done+' / '+t+'　正确率 '+(done?Math.round(100*(done-w.length)/done)+'%':'—')+'</p><progress value="'+done+'" max="'+t+'"></progress><nav><button id=prev '+(k===0?'disabled':'')+'>上一题</button><button id=all>题目总览</button>'+(k<t-1?'<button id=next>下一题</button>':'')+(k<t?'<button id=jump>'+(done===t?'查看总结':'下一道未答')+'</button>':'')+'</nav>'
 scrollTo(0,0)
 app.querySelector('#prev').onclick=()=>draw(k-1)
 app.querySelector('#all').onclick=overview
 if(k<t-1)app.querySelector('#next').onclick=()=>draw(k+1)
 if(k<t)app.querySelector('#jump').onclick=()=>draw(pending(k+1))
 if(k===t&&done===t){app.insertAdjacentHTML('beforeend','<article><h2>正确率 '+Math.round(100*(t-w.length)/t)+'%　·　错题 '+w.length+'</h2>'+(w.length?'<button class=main onclick="redo(false)">重做这 '+w.length+' 道错题</button> ':'全部答对了！ ')+'<button onclick="redo(true)">重新随机练习</button>'+w.map(i=>'<details><summary>'+esc(Q[i].title)+'</summary>'+explain(Q[i],s.a[s.ids.indexOf(i)])+'</details>').join('')+'</article>');return}
let q=Q[s.ids[k]],m=q.answer.length>1
app.insertAdjacentHTML('beforeend','<article><small>第 '+(k+1)+' 题 · '+q.type+'　·　原卷第 '+q.page+' 页　/　'+q.num+' 题</small><h2>'+esc(q.title)+'</h2>'+q.opts.map((o,j)=>'<button class=opt>'+('ABCDEFG'[j])+'　'+esc(o)+'</button>').join('')+'<section></section><footer><small>'+(m?'可多选，选全得分':'请选择一项')+'</small><button class=main disabled>提交答案</button></footer></article>')
let bs=[...app.querySelectorAll('.opt')],go=app.querySelector('footer button')

if(s.a[k]){
 bs.forEach((b,j)=>{b.disabled=true;b.className='opt '+(q.answer.includes('ABCDEFG'[j])?'yes':pick.includes('ABCDEFG'[j])?'no':'')})
 app.querySelector('section').innerHTML=explain(q,pick)
 go.previousElementSibling.textContent='已作答'
 go.disabled=false;go.textContent=done===t?'查看总结':'下一道未答'
 go.onclick=()=>draw(pending(k+1));return
}
go.disabled=!pick
bs.forEach((b,i)=>{
 b.classList.toggle('on',pick.includes('ABCDEFG'[i]))
 b.onclick=()=>{if(!m)bs.forEach(x=>x.classList.remove('on'));b.classList.toggle('on')
 pick=bs.map((x,j)=>x.classList.contains('on')?'ABCDEFG'[j]:'').join('')
 s.drafts[k]=pick;saveState();go.disabled=!pick}
})
go.onclick=()=>{s.a[k]=pick;delete s.drafts[k];draw(k);app.querySelector('section').scrollIntoView({block:'start'})}
}
