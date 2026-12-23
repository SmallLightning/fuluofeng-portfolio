const $=id=>document.getElementById(id),app=$('app'),gate=$('gate'),sync=$('sync')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let Q,s,pick,who='毛概',token='',timer,busy=false,dirty=false
let loginName='',handle=''
async function api(route,body,signal,onProgress){
 if(location.protocol!=='https:')throw Error('请通过 https://fuluofeng.me/study/ 打开自习室。')
 let r
 try{
  r=await fetch('/study-api/'+route,{method:'POST',cache:'no-store',headers:{Authorization:handle?'Device '+handle:'Bearer '+token,'X-Study-Name':encodeURIComponent(loginName),'Content-Type':'application/json'},body,keepalive:route.startsWith("save?"),signal:signal||window.AbortSignal?.timeout?.(route==="room"?35000:18000)})
 }catch{throw Error('网络连接失败或超时，请切换网络后重试。')}
 if(r.status===403)throw Error('请求被拒绝（403）。请在系统浏览器直接打开 https://fuluofeng.me/study/ 。')
 if(r.status===503)throw Error('自习室服务暂时不可用（503），请稍后重试。')
 if(r.status===409)throw Error('该邀请码已有人占用。如是本人更换设备，请用昵称和邀请码重新登录。')
 if(r.status===429)throw Error('操作比较频繁，请稍等一分钟再试。')
 if(r.status===401&&handle)throw Error('快捷登录已失效，请用昵称和邀请码重新登录。')
 if(!r.ok)throw Error(r.status===401?'个人码无效或已停用，请联系分享人。':'未能连接自习室（'+r.status+'），请稍后重试。')
 try{
  if(!onProgress||!r.body?.getReader||!window.TextDecoder)return await r.json()
  const reader=r.body.getReader(),decoder=new TextDecoder()
  let data='',bytes=0
  onProgress(0)
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   bytes+=value.byteLength
   data+=decoder.decode(value,{stream:true})
   onProgress(bytes)
  }
  return JSON.parse(data+decoder.decode())
 }catch(err){
  if(signal?.aborted)throw err
  if(err.name==='TimeoutError')throw Error('读取超时，请重试。')
  throw Error('数据接收不完整，请重新加载。')
 }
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
$('exit').onclick=async()=>{if(typeof examPause==='function')examPause();await flush();if(!dirty&&!busy)location.replace(location.pathname)}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})


function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function wrong(){return s.ids.filter((i,k)=>s.a[k]&&s.a[k]!=Q[i].answer)}
// Flags follow the same round positions as answers, without changing accuracy.
function flagged(k){return !!s.unsure?.includes(k)}
function reviewIds(){return s.ids.filter((id,k)=>s.a[k]&&(flagged(k)||s.a[k]!==Q[id].answer))}
function markControl(result,k){
 const button=document.createElement('button')
 button.className='unsure'
 button.type='button'
 button.innerHTML='<svg viewBox="0 0 20 22" width="16" height="18" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h12v16l-6-4-6 4z"/></svg><span></span>'
 function paint(){
  button.setAttribute('aria-pressed',String(flagged(k)))
  button.lastElementChild.textContent=flagged(k)?'已加入错题本 · 取消':'不确定 · 加入错题本'
 }
 button.onclick=()=>{
  s.unsure=flagged(k)?s.unsure.filter(i=>i!==k):[...s.unsure||[],k]
  paint();saveState();flush()
 }
 paint()
 result.querySelector('.resultLine').after(button)
}
function redo(all){if(all&&!confirm("这将清空本轮进度并重新随机排题，确定吗？"))return;s={ids:shuffle(all?Q.map((_,i)=>i):reviewIds()),a:[],round:all?1:s.round+1};draw()}
function explain(q,v){
 const answer='<p class="resultLine '+(v===q.answer?'yes':'no')+'">'+
  (v===q.answer?'你选的 '+v+' 完全正确':(v?'你的答案 '+v:'未作答')+'　正确答案 '+q.answer)+'</p>'
 return answer+hint(q)+studyReadingPanel(q)+q.opts.map((o,j)=>{
  const l='ABCDEFG'[j],hit=q.answer.includes(l)
  const explanation=q.why[j].trim()
  const suffix='结合题干判断：'+q.note.trim()
  const why=explanation.endsWith(suffix)&&explanation.length>suffix.length?explanation.slice(0,-suffix.length):explanation
  const chosen=v.includes(l)
  const status=hit?(chosen||q.answer.length===1?'正确':'漏选'):chosen?'误选':'排除'
  return '<div class="analysis '+(hit?'correct':chosen?'mistake':'excluded')+'"><strong>'+l+' · '+status+'</strong><span>'+esc(o)+'</span><div>'+esc(displayReason(q,why))+optionReading(q,j)+'</div></div>'
 }).join('')
}
function statusAt(i){return !s.a[i]?'未答':s.a[i]===Q[s.ids[i]].answer?'答对':'答错'}
function pending(from=0){let t=s.ids.length;for(let j=0;j<t;j++){let i=(from+j)%t;if(!s.a[i])return i}return t}
function overview(){
 let pos=s.pos
 app.innerHTML='<article><h2>题目总览 · '+s.ids.length+' 题</h2><div class=tools><header><button id=back>返回原位</button><select aria-label="答题状态"><option>全部</option><option>未答</option><option>答错</option><option>答对</option><option>不确定</option><option>错题本</option></select><button id=resume>继续练习</button></header><input type=search placeholder="搜索练习序号、原题号或题干" aria-label="搜索题目"><small id=count></small></div><div id=list></div></article>'
 let input=app.querySelector('input'),sel=app.querySelector('select'),list=app.querySelector('#list')
 app.querySelector('#back').onclick=()=>turnPage(pos,-1)
 let resume=app.querySelector('#resume')
 if(pending()===s.ids.length)resume.textContent='查看总结'
 resume.onclick=()=>turnPage(pending(pos))
 function fill(){
 let v=input.value.trim(),n=0
 list.innerHTML=s.ids.map((id,i)=>{let q=Q[id],a=statusAt(i)
 const matches=sel.value==='不确定'?flagged(i):sel.value==='错题本'?(flagged(i)||a==='答错'):!sel.selectedIndex||sel.value===a
 if(!matches||v&&String(i+1)!==v&&String(q.num)!==v&&!q.title.includes(v))return ''
 n++
 return '<button class="entry '+(a==='答对'?'yes':a==='答错'?'no':'')+(pos===i?' active':'')+'" data-i="'+i+'"><small>第 '+(i+1)+' 题 · '+a+(flagged(i)?' · 不确定':'')+' · '+q.type+' · 原卷第 '+q.page+' 页 / '+q.num+' 题</small><br>'+esc(q.title)+'</button>'}).join('')
 app.querySelector('#count').textContent=n?'共 '+n+' 题，点击题干跳转':'没有匹配的题目'
 scrollTo(0,0)}
 list.onclick=e=>{let b=e.target.closest('button');if(b)turnPage(+b.dataset.i,+b.dataset.i<pos?-1:1)}
 input.oninput=sel.onchange=fill;fill()
}
// Keep the overall progress bar readable even for a 500+ question bank.
function light(done,total=s.ids.length){
 const rail=app.querySelector('.rail')
 let stops=rail.querySelector('.stops')
 if(!stops){
  stops=document.createElement('div')
  stops.className='stops'
  stops.setAttribute('aria-hidden','true')
  rail.append(stops)
 }
 const divisions=Math.min(total,10)
 stops.innerHTML=Array.from({length:divisions},(_,i)=>{
  const lit=done*divisions>=(i+1)*total
  const star=(i+1)%5===0||i+1===divisions
  return '<span class="'+(lit?'lit':'')+'">'+(star?'✦':'')+'</span>'
 }).join('')
}
function rewardProgress(){
 const done=s.a.filter(Boolean).length,total=s.ids.length
 if(done%5 && done!==total)return
 const tier=done===total?4:Math.min(4,done/5)
 const cheer=done===total?'这一轮，走完啦！':done<=20?
  ['','好开头，休息一下也可以','双星交映','星河流转','繁星满纸'][tier]:
  ['稳稳前进！','继续保持！','又前进了五题！','眼睛也歇一会吧'][done/5%4]
 const label=(s.round>1?'已复习 ':'已完成 ')+done+' 题 · '+cheer
 const bar=app.querySelector('.track')
 bar.style.setProperty('--at',100*done/total+'%')
 const sparks=Array.from({length:12},(_,i)=>{
  const angle=i*Math.PI/6,r=i%2?22:32
  return '<i style="--x:'+Math.round(r*Math.cos(angle))+'px;--y:'+Math.round(r*Math.sin(angle))+'px">✦</i>'
 }).join('')
 bar.insertAdjacentHTML('beforeend','<strong role="status">✦ '+label+'</strong><div class="comet" aria-hidden="true">✦</div><div class="burst" aria-hidden="true">'+sparks+'</div>')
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
 bar.classList.add('earned')
 setTimeout(()=>{
  bar.classList.remove('earned')
  delete bar.dataset.tier
  bar.querySelectorAll('strong,.comet,.burst,.orbit').forEach(el=>el.remove())
 },2400)
}
let instant=true
try{instant=localStorage.getItem('study-instant')!=='off'}catch{}
const motionAllowed=()=>!document.documentElement.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches
const narrow=matchMedia('(max-width: 760px)')
function turnPage(at,direction=1){
 if(!motionAllowed()){draw(at,true);return}
 const root=document.documentElement
 if(document.startViewTransition){
  if(root.hasAttribute('data-turn'))return
  root.dataset.turn=direction>0?'forward':'back'
  // At the top only the question moves. From a scrolled explanation,
  // change the viewport behind the outgoing snapshot instead of scrolling it.
  root.classList.toggle('turnCard',!!app.querySelector('.question')&&Math.abs(narrow.matches?app.querySelector('nav').getBoundingClientRect().top-4:scrollY)<2&&at<s.ids.length)
  const transition=document.startViewTransition(()=>draw(at,true))
  transition.finished.finally(()=>{delete root.dataset.turn;root.classList.remove('turnCard')})
 }else{
  draw(at,true)
  app.querySelector('article')?.animate?.([{transform:'translateX('+direction*12+'px)'},{transform:'none'}],
   {duration:320,easing:'cubic-bezier(.16,.76,.2,1)'})
 }
}
function optionMarkup(text,i){
 const icon='<svg class="answer-icon" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12" pathLength="1"/><path pathLength="1"/></svg>'
 return '<button class="opt" style="--order:'+i+'"><span class="letter">'+'ABCDEFG'[i]+'</span><span class="choice">'+esc(text)+'</span>'+icon+'</button>'
}
function draw(at,turn=false){
 let t=s.ids.length,done=s.a.filter(Boolean).length,w=wrong(),k=at??s.pos??pending()
 s.pos=k;s.drafts??={};pick=s.a[k]||s.drafts[k]||'';saveState()
 app.innerHTML='<p>'+esc(who)+' · '+(s.round===1?'随机练习':'错题本重练 '+(s.round-1))+'　已答 '+done+' / '+t+'　正确率 '+(done?Math.round(100*(done-w.length)/done)+'%':'—')+'</p><div class="rail"><div class="track"><progress aria-label="本轮进度" value="'+done+'" max="'+t+'"></progress></div></div><nav><button id=prev '+(k===0?'disabled':'')+'>上一题</button><button id=all>题目总览</button><button id=mock>考前模拟</button><button id=meet>会议专题</button>'+(k<t-1?'<button id=next>下一题</button>':'')+(k<t?'<button id=jump>'+(done===t?'查看总结':'下一道未答')+'</button>':'')+'</nav>'
 light(done)
 const align=turn&&narrow.matches&&k<t
 if(!align)scrollTo(0,0)
 app.querySelector('#prev').onclick=()=>turnPage(k-1,-1)
 app.querySelector('#all').onclick=overview
 app.querySelector('#mock').onclick=()=>startExam(false)
 app.querySelector('#meet').onclick=()=>openMeetings()
 if(k<t-1)app.querySelector('#next').onclick=()=>turnPage(k+1)
 if(k<t)app.querySelector('#jump').onclick=()=>turnPage(pending(k+1))
 if(k===t&&done===t){
  const review=reviewIds()
  app.insertAdjacentHTML('beforeend','<article><h2>正确率 '+Math.round(100*(t-w.length)/t)+'%　·　答错 '+w.length+'　·　不确定 '+(s.unsure?.length||0)+'</h2>'+
   (review.length?'<button class=main onclick="redo(false)">重练错题本 · '+review.length+' 题</button> ':'全部答对了！ ')+
   '<button onclick="redo(true)">重新随机练习</button>'+review.map(i=>{
    const index=s.ids.indexOf(i)
    return '<details><summary>'+(flagged(index)?'不确定':'答错')+' · '+esc(Q[i].title)+'</summary>'+explain(Q[i],s.a[index])+'</details>'
   }).join('')+'</article>')
  return
 }
let q=Q[s.ids[k]],m=q.answer.length>1
app.insertAdjacentHTML('beforeend','<article class="question '+(m?'multi':'single')+'"><div class="type">' +'<span class="mark" aria-hidden="true"></span><strong>'+(m?'多选题':'单选题')+'</strong><span class="rule">'+(m?'至少选 2 项':'只选 1 项')+'</span></div>'+
 (m?'':'<label class="autoJudge"><input type="checkbox" id="instant" '+(instant?'checked':'')+'>单选即判</label>')+
 '<small>第 '+(k+1)+' 题 · 原卷第 '+q.page+' 页　/　'+q.num+' 题</small><h2>'+esc(q.title)+'</h2>'+q.opts.map(optionMarkup).join('')+'<footer><small>'+(m?'可多选，选全得分':'请选择一项')+'</small><button class=main disabled>提交答案</button></footer><section></section></article>')
if(align){
 const nav=app.querySelector('nav')
 nav.classList.add('readingAnchor')
 window.scrollTo({top:scrollY+nav.getBoundingClientRect().top-4,behavior:'instant'})
}
let bs=[...app.querySelectorAll('.opt')],go=app.querySelector('footer button')

function updateMode(){
 if(!m)go.previousElementSibling.textContent=instant?'点击选项，即可看解析':pick?'已选 '+pick:'请选择一项'
 go.hidden=!m&&instant&&!pick
}
if(!m){
 $('instant').onchange=e=>{
  instant=e.target.checked
  try{localStorage.setItem('study-instant',instant?'on':'off')}catch{}
  if(!s.a[k])updateMode()
 }
}
function reveal(){
 go.hidden=false
 bs.forEach((b,j)=>{
  const letter='ABCDEFG'[j],correct=q.answer.includes(letter),chosen=pick.includes(letter)
  b.disabled=true
  b.className='opt '+(correct?'yes':chosen?'no':'')
  b.setAttribute('aria-pressed',chosen)
  b.querySelector('path').setAttribute('d',correct?'M8 14l4 4 8-9':'M9 9l10 10M19 9L9 19')
 })
 const result=app.querySelector('section')
 result.innerHTML=explain(q,pick)
 if(pick===q.answer)markControl(result,k)
 Array.from(result.children).forEach((el,i)=>el.style.setProperty('--step',i))
 go.previousElementSibling.textContent='已作答'
 go.disabled=false;go.textContent=done===t?'查看总结':'下一道未答'
 go.onclick=()=>turnPage(pending(k+1))
 const bottom=go.cloneNode(true)
 bottom.onclick=go.onclick
 app.querySelector('section').append(bottom)
}
if(s.a[k]){reveal();return}
updateMode()
go.disabled=pick.length<(m?2:1)
bs.forEach((b,i)=>{
 b.classList.toggle('on',pick.includes('ABCDEFG'[i]));b.setAttribute('aria-pressed',b.classList.contains('on'))
 b.onclick=()=>{if(!m)bs.forEach(x=>x.classList.remove('on'));b.classList.toggle('on')
 pick=bs.map((x,j)=>x.classList.contains('on')?'ABCDEFG'[j]:'').join('')
 if(!m&&instant){submit();return}
 s.drafts[k]=pick;saveState();go.disabled=pick.length<(m?2:1);go.previousElementSibling.textContent='已选 '+pick.length+' 项';bs.forEach(x=>x.setAttribute('aria-pressed',x.classList.contains('on')))}
})
go.onclick=submit
function submit(){
 if(s.a[k]||!pick)return
 s.a[k]=pick
 delete s.drafts[k]
 saveState()
 flush()
 done++
 const stats=app.querySelector('p')
 stats.textContent=stats.textContent.split('已答')[0]+'已答 '+done+' / '+t+'　正确率 '+Math.round(100*(done-wrong().length)/done)+'%'
 app.querySelector('progress').value=done
 light(done)
 if(done===t)app.querySelector('#jump').textContent='查看总结'
 reveal()
 celebrate(q,pick)
}
}
function celebrate(q,answer){
 const ok=q.answer===answer
 const hits=[...answer].filter(x=>q.answer.includes(x)).length
 const misses=q.answer.length-hits,extras=answer.length-hits
 const label=ok?(s.round>1?'这道题，拿下了！':q.answer.length>1?'全部选对！':'答对了！'):
  (hits&&!extras?'方向对了，还差 '+misses+' 项':hits&&!misses?'正确项都找到了，多选了 '+extras+' 项':hits?'已经选对了 '+hits+' 项':'别急，这题可以再练')
 const tip=ok?'稳稳拿下，继续保持。':(q.title.match(/不正确|不属于|不包括|错误|不是/)?'留意题干中的否定词，再看选项。':hits?'对照下面的解析，看看哪一项容易混淆。':'先看题眼，稍后在错题轮再试一次。')
 const icon=ok?'<circle cx="24" cy="24" r="19"/><path d="M14 24l7 7 14-15"/>':'<path d="M24 40V26C24 15 12 14 6 14Q8 29 24 27M24 23C24 11 35 7 42 7Q42 23 24 23M13 41Q24 35 35 41"/>'
 rewardProgress()
 const section=app.querySelector('article>section')
 section.querySelector('.resultLine').remove()
 const stars=Array.from({length:ok?5:3},(_,i)=>'<i style="--x:'+Math.round(Math.cos(i*2.4)*32)+'px;--y:'+Math.round(Math.sin(i*2.4)*25)+'px;--delay:'+i*36+'ms">✦</i>').join('')
 const footer=app.querySelector('footer')
 footer.querySelector('small').remove()
 footer.insertAdjacentHTML('afterbegin','<div role="status" class="reward '+(ok?'win':'grow')+'"><div class="emblem"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>'+stars+'</div><div><strong>'+label+'</strong><div>'+(ok?tip:'正确答案 '+q.answer)+'</div></div></div>')
 const article=section.closest('article')
 article.classList.add('submitted')
 if(!ok){
  const nudge=document.createElement('p')
  nudge.className='nudge'
  nudge.textContent=tip
  section.prepend(nudge)
 }
}

const studyRefs=[
  [
    "百年历史决议（2021）",
    "https://www.miit.gov.cn/xwdt/szyw/art/2021/art_78a094259245416f951f998cd224d65b.html"
  ],
  [
    "党章（2022）",
    "https://chinajob.mohrss.gov.cn/h5/c/2022-10-27/363200.shtml"
  ],
  [
    "十九大报告（2017）",
    "https://lxjj.gov.cn/contents/17/3401.html"
  ],
  [
    "二十大报告（2022）",
    "https://www.mfa.gov.cn/ziliao_674904/zt_674979/dnzt_674981/qtzt/twwt/xjpzsjstzyjh/202304/t20230410_11057003.html"
  ],
  [
    "历史决议（1981）",
    "https://yndx.gov.cn/html/210507/14467.html"
  ],
  [
    "香港基本法",
    "https://www.hmo.gov.cn/2026/08/23/ARTIBTXcR7YFbYzoa2zMztm7260823.shtml"
  ],
  [
    "二十届三中全会决定（2024）",
    "https://www.fmprc.gov.cn/web/wjb_673085/zzjg_673183/xws_674681/xgxw_674683/202407/t20240721_11457414.shtml"
  ],
  [
    "宪法（2018年修正）",
    "https://www.zscourt.gov.cn/flfg/content/18378/81951.html"
  ],
  [
    "新发展理念·篇目介绍",
    "https://www.cac.gov.cn/2021-08/16/c_1630704369471859.htm"
  ],
  [
    "十八届三中全会公报（2013）",
    "https://www.ndrc.gov.cn/fggz/tzgg/ggkx/201311/t20131120_1071694.html"
  ],
  [
    "全面建成小康社会大事记",
    "https://www.samr.gov.cn/zt/ndzt/2021n/fdbnlqhxzc/xdswsxbsskxj/art/2023/art_43ba8d38ff2b470da6135a6b4e13f908.html"
  ],
  [
    "中国的民主（2021）",
    "https://nmca.miit.gov.cn/xwdt/szyw/art/2021/art_e3f97557ff784e3a91e5c88628c5eec4.html"
  ],
  [
    "全面从严治党决定（2026）",
    "https://www.samr.gov.cn/jjz/ywdt/art/2026/art_6d090851dbaa497188353826ac7a61d2.html"
  ],
  [
    "教育部·中国革命理论教学要点（2003）",
    "https://www.moe.gov.cn/srcsite/A13/moe_772/200302/t20030216_80595.html"
  ],
  [
    "十八大党章修正案决议（2012）",
    "https://www.moe.gov.cn/jyb_xwfb/s6052/moe_838/201211/t20121114_144531.html"
  ],
  [
    "台湾问题与新时代中国统一事业（2022）",
    "https://www.zjsjw.gov.cn/toutiao/202604/t20260423_7340778.shtml"
  ],
  [
    "遵义会议和红军长征的胜利",
    "https://www.miit.gov.cn/ztzl/rdzt/dsxxjyzl/xxzl/art/2021/art_a43d76bc5e694806889c07fc36ec6adc.html"
  ],
  [
    "教育强国建设规划纲要",
    "https://www.moe.gov.cn/jyb_xxgk/moe_1777/moe_1778/202501/t20250119_1176193.html"
  ],
  [
    "党史军史教育讲话",
    "https://www.cac.gov.cn/2021-07/31/c_1629332473016163.htm"
  ],
  [
    "文化传承发展座谈会讲话（2023）",
    "https://hudong.moe.gov.cn/jyb_xwfb/moe_176/202308/t20230831_1077496.html"
  ],
  [
    "生态文明建设的重大关系（2023）",
    "https://www.mee.gov.cn/ywdt/szyw/202311/t20231115_1056497.shtml"
  ],
  [
    "党史大事记（1921—1977）",
    "https://www.ndrc.gov.cn/fggz/fgjh/djzc/202107/t20210702_1285248.html"
  ],
  [
    "脱贫攻坚总结表彰大会讲话（2021）",
    "https://www.moe.gov.cn/jyb_xwfb/moe_176/202102/t20210225_514949.html"
  ],
  [
    "携手构建人类命运共同体（2023）",
    "https://www.mfa.gov.cn/web/zyxw/202309/t20230926_11150108.shtml"
  ],
  [
    "全面从严治党决定起草说明（2026）",
    "https://www.news.cn/politics/20261101/b3a9dee44baf4f719b53067dce636e1d/c.html"
  ],
  [
    "国家发改委·长江十年禁渔",
    "https://www.ndrc.gov.cn/fggz/fzzlgh/gjfzgh/202112/t20211224_1309410.html"
  ],
  [
    "碳达峰碳中和工作意见（2021）",
    "https://www.mee.gov.cn/zcwj/zyygwj/202110/t20211024_957580.shtml"
  ],
  [
    "邓小平理论的地位和作用 · 共产党员网",
    "https://news.12371.cn/2014/08/25/ARTI1408920241952920.shtml"
  ],
  [
    "科学发展观的提出 · 青海人大",
    "https://qhrd.gov.cn/zyfb/qhrd/lnqhrd/2005n/2005nqhrdd3q/bcgcdyxjx_433/200509/t20050902_50523.html"
  ]
];
function displayReason(q,w){
 if(!q.read)return w
 const n=q.note.trim()
 if(w!==n&&w.endsWith(n)&&w.length-n.length>14&&q.why.filter(x=>x.endsWith(n)).length>1)return w.slice(0,-n.length)
 return w
}
function studyReadingPanel(q){
 if(!q.read)return ''
 const [text,ids,keyword]=q.read
 const links=ids.map((id,j)=>{
 if(!studyRefs[id])return ''
 const [name,url]=studyRefs[id]
 const pos=!j&&keyword?'#:~:text='+encodeURIComponent(keyword):''
 return '<a href="'+url+pos+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>'
 }).join('')
 return '<aside class="reading"><b>'+(/原卷|歧义|口径/.test(q.note)?'留意卷面口径':'考点背景')+'</b><p>'+esc(text)+'</p><details><summary>延伸阅读 · '+ids.length+' 份资料</summary><div>'+links+'</div></details></aside>'
}

function optionReading(q,j){
 const id=q.anchors?.[j]
 if(!(id>=0))return ''
 const [title,url]=studyRefs[id]
 const term=q.opts[j].replace(/^[。，“” ]+|[。，“” ]+$/g,'')
 return '<a class="optionRef" target="_blank" rel="noopener noreferrer" href="'+url+'#:~:text='+encodeURIComponent(term)+'">在原文中查找 · '+esc(title)+' ↗</a>'
}
