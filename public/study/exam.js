const EXAM_SINGLE=70,EXAM_MULTI=30
let inExam=false,exam=null,examTick=null,examLastTick=0

function examKey(k=course){return 'study-exam-v1-'+k}
function loadExam(k=course){
 try{
  const raw=localStorage.getItem(examKey(k))
  if(!raw)return null
  const d=JSON.parse(raw)
  if(!d||!Array.isArray(d.ids)||!d.ids.length||!Array.isArray(d.a)||d.a.length!==d.ids.length)return null
  d.marks=Array.isArray(d.marks)?d.marks:[]
  d.pos=Number.isInteger(d.pos)&&d.pos>=0&&d.pos<d.ids.length?d.pos:0
  d.elapsed=Number.isFinite(d.elapsed)&&d.elapsed>=0?d.elapsed:0
  d.singleCount=Number.isInteger(d.singleCount)?d.singleCount:Math.min(EXAM_SINGLE,d.ids.length)
  d.multiCount=Number.isInteger(d.multiCount)?d.multiCount:Math.max(0,d.ids.length-d.singleCount)
  return d
 }catch{return null}
}
function saveExam(){
 if(!exam||!course)return
 try{localStorage.setItem(examKey(course),JSON.stringify(exam))}catch{}
}
function examSummary(k){
 const d=loadExam(k)
 if(!d)return null
 const done=d.a.filter(Boolean).length
 return {done,total:d.ids.length,submitted:!!d.submitted,score:d.score||null}
}
function examStopTimer(){
 if(exam&&!exam.submitted&&examLastTick){
  exam.elapsed+=Math.max(0,Date.now()-examLastTick)
  examLastTick=0
  saveExam()
 }
 clearInterval(examTick)
 examTick=null
}
function examStartTimer(){
 examStopTimer()
 if(!inExam||!exam||exam.submitted)return
 examLastTick=Date.now()
 examTick=setInterval(()=>{
  if(!inExam||!exam||exam.submitted){examStopTimer();return}
  if(document.hidden){examLastTick=Date.now();return}
  const now=Date.now()
  exam.elapsed+=Math.max(0,now-examLastTick)
  examLastTick=now
  const el=$('examTimer')
  if(el)el.textContent=formatDuration(exam.elapsed)
  if(Math.floor(exam.elapsed/1000)%5===0)saveExam()
 },1000)
}
function formatDuration(ms){
 const sec=Math.max(0,Math.floor(ms/1000))
 const m=Math.floor(sec/60),s=sec%60
 return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')
}
document.addEventListener('visibilitychange',()=>{
 if(!inExam||!exam||exam.submitted)return
 if(document.hidden){
  if(examLastTick){exam.elapsed+=Math.max(0,Date.now()-examLastTick);examLastTick=0;saveExam()}
 }else{
  examLastTick=Date.now()
 }
})

function buildExamPaper(){
 const singles=[],multis=[]
 Q.forEach((q,i)=>{
  if(q.answer.length===1)singles.push(i)
  else multis.push(i)
 })
 const pickedSingle=shuffle(singles).slice(0,Math.min(EXAM_SINGLE,singles.length))
 const pickedMulti=shuffle(multis).slice(0,Math.min(EXAM_MULTI,multis.length))
 const ids=[...pickedSingle,...pickedMulti]
 return {
  ids,
  a:Array(ids.length).fill(''),
  marks:[],
  pos:0,
  elapsed:0,
  submitted:false,
  score:null,
  singleCount:pickedSingle.length,
  multiCount:pickedMulti.length,
  reviewFilter:'wrong',
  reviewAt:-1
 }
}
function validExamForBank(d){
 return d&&d.ids.every(id=>Number.isInteger(id)&&id>=0&&id<Q.length)
}
function startExam(fresh=false){
 const existing=fresh?null:loadExam(course)
 exam=existing&&validExamForBank(existing)?existing:buildExamPaper()
 inExam=true
 saveExam()
 if(exam.submitted)drawExamResult()
 else{examStartTimer();drawExam(exam.pos)}
}
function leaveExamToPractice(){
 examStopTimer()
 inExam=false
 sync.hidden=false
 if(dirty)flush()
 else sync.textContent='已同步 ✓'
 turnPage(s.pos??0,-1)
}
function examPause(){
 if(!inExam)return
 examStopTimer()
 inExam=false
}
function examMarked(k){return !!exam.marks?.includes(k)}
function examCounts(){
 let sDone=0,mDone=0
 for(let i=0;i<exam.ids.length;i++){
  if(!exam.a[i])continue
  if(i<exam.singleCount)sDone++
  else mDone++
 }
 return {sDone,mDone,done:sDone+mDone,total:exam.ids.length}
}
function examTurn(at,direction=1){
 if(!motionAllowed()){drawExam(at,true);return}
 const root=document.documentElement
 if(document.startViewTransition){
  if(root.hasAttribute('data-turn'))return
  root.dataset.turn=direction>0?'forward':'back'
  root.classList.toggle('turnCard',!!app.querySelector('.question')&&Math.abs(narrow.matches?app.querySelector('nav').getBoundingClientRect().top-4:scrollY)<2)
  const transition=document.startViewTransition(()=>drawExam(at,true))
  transition.finished.finally(()=>{delete root.dataset.turn;root.classList.remove('turnCard')})
 }else{
  drawExam(at,true)
 }
}
function drawExam(at,turn=false){
 if(!exam)return
 if(exam.submitted){drawExamResult();return}
 sync.hidden=true
 const t=exam.ids.length
 const k=Math.max(0,Math.min(t-1,at??exam.pos??0))
 exam.pos=k
 saveExam()
 const c=examCounts()
 const q=Q[exam.ids[k]],m=q.answer.length>1
 let chosen=exam.a[k]||''
 const marked=examMarked(k)
 app.innerHTML=`
  <div class="examMeta">
   <p>${esc(who)} · 考前模拟　已答 <b id="examDone">${c.done}</b> / ${t}<span>（单选 ${c.sDone}/${exam.singleCount} · 多选 ${c.mDone}/${exam.multiCount}）</span></p>
   <span class="examClock" aria-label="已用时间">计时 <strong id="examTimer">${formatDuration(exam.elapsed)}</strong></span>
  </div>
  <div class="rail"><div class="track"><progress id="examBar" aria-label="模拟卷进度" value="${c.done}" max="${t}"></progress></div></div>
  <nav class="examNav">
   <button id="exPrev" ${k===0?'disabled':''}>上一题</button>
   <button id="exSheet">答题卡</button>
   ${k<t-1?'<button id="exNext">下一题</button>':''}
   <button id="exBack">返回练习</button>
   <button id="exSubmit" class="examSubmitBtn">交卷判分</button>
  </nav>
  <article class="question examCard ${m?'multi':'single'}">
   <div class="examHead">
    <div class="type"><span class="mark" aria-hidden="true"></span><strong>${m?'多选题':'单选题'}</strong><span class="rule">${m?'1 分 · 选全得分':'1 分 · 单选'}</span></div>
    <button type="button" class="unsure examFlag" id="exFlag" aria-pressed="${marked}">
     <svg viewBox="0 0 20 22" width="15" height="17" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h12v16l-6-4-6 4z"/></svg>
     <span>${marked?'已标存疑':'标记存疑'}</span>
    </button>
   </div>
   <small>第 ${k+1} / ${t} 题${k<exam.singleCount?' · 第一部分 单选题':' · 第二部分 多选题'}</small>
   <h2>${esc(q.title)}</h2>
   ${q.opts.map(optionMarkup).join('')}
   <footer>
    <small id="exPick">${chosen?(m?'已选 '+chosen:'已选 '+chosen):'未作答'}</small>
    <button class="main" id="exGo">${k<t-1?'下一题　→':'交卷判分　→'}</button>
   </footer>
  </article>`
 light(c.done,t)
 const align=turn&&narrow.matches
 if(!align)scrollTo(0,0)
 else{
  const nav=app.querySelector('nav')
  nav.classList.add('readingAnchor')
  window.scrollTo({top:scrollY+nav.getBoundingClientRect().top-4,behavior:'instant'})
 }
 $('exPrev').onclick=()=>examTurn(k-1,-1)
 $('exSheet').onclick=drawExamSheet
 if($('exNext'))$('exNext').onclick=()=>examTurn(k+1,1)
 $('exBack').onclick=leaveExamToPractice
 $('exSubmit').onclick=confirmSubmitExam
 $('exGo').onclick=()=>k<t-1?examTurn(k+1,1):confirmSubmitExam()
 $('exFlag').onclick=()=>{
  exam.marks=examMarked(k)?exam.marks.filter(i=>i!==k):[...exam.marks,k]
  const now=examMarked(k)
  $('exFlag').setAttribute('aria-pressed',String(now))
  $('exFlag').lastElementChild.textContent=now?'已标存疑':'标记存疑'
  saveExam()
 }
 const bs=[...app.querySelectorAll('.opt')]
 const syncHeader=()=>{
  const cur=examCounts()
  $('examDone').textContent=cur.done
  app.querySelector('.examMeta p span').textContent=`（单选 ${cur.sDone}/${exam.singleCount} · 多选 ${cur.mDone}/${exam.multiCount}）`
  $('examBar').value=cur.done
  light(cur.done)
 }
 bs.forEach((b,i)=>{
  const letter='ABCDEFG'[i]
  const active=chosen.includes(letter)
  b.classList.toggle('on',active)
  b.setAttribute('aria-pressed',String(active))
  b.onclick=()=>{
   if(!m){
    bs.forEach(x=>x.classList.remove('on'))
    b.classList.add('on')
   }else{
    b.classList.toggle('on')
   }
   chosen=bs.map((x,j)=>x.classList.contains('on')?'ABCDEFG'[j]:'').join('')
   bs.forEach(x=>x.setAttribute('aria-pressed',String(x.classList.contains('on'))))
   exam.a[k]=chosen
   $('exPick').textContent=chosen?'已选 '+chosen:'未作答'
   saveExam()
   syncHeader()
  }
 })
 examStartTimer()
}

function drawExamSheet(){
 const c=examCounts()
 const left=c.total-c.done
 const cell=(i)=>{
  const done=!!exam.a[i],flag=examMarked(i),cur=exam.pos===i
  return `<button type="button" class="sheetCell${done?' done':''}${flag?' flagged':''}${cur?' current':''}" data-i="${i}">${i+1}</button>`
 }
 const singleCells=Array.from({length:exam.singleCount},(_,i)=>cell(i)).join('')
 const multiCells=Array.from({length:exam.multiCount},(_,i)=>cell(exam.singleCount+i)).join('')
 app.innerHTML=`
  <article class="examSheet">
   <div class="sheetTop">
    <div>
     <h2>${esc(who)} · 模拟答题卡</h2>
     <p>已答 ${c.done} / ${c.total} 题 · 未答 ${left} 题 · 存疑 ${exam.marks.length} 题 · 用时 <strong id="examTimer">${formatDuration(exam.elapsed)}</strong></p>
    </div>
    <div class="sheetActions">
     <button id="shBack">返回第 ${exam.pos+1} 题</button>
     <button id="shNew">重新抽卷</button>
     <button id="shSubmit" class="main">交卷判分</button>
    </div>
   </div>
   <div class="sheetLegend">
    <span><i class="dot done"></i>已答</span>
    <span><i class="dot"></i>未答</span>
    <span><i class="dot flagged"></i>存疑</span>
    <span><i class="dot current"></i>当前</span>
   </div>
   <h3>一、单选题（共 ${exam.singleCount} 题，每题 1 分）</h3>
   <div class="sheetGrid">${singleCells}</div>
   <h3>二、多选题（共 ${exam.multiCount} 题，每题 1 分）</h3>
   <div class="sheetGrid">${multiCells}</div>
  </article>`
 scrollTo(0,0)
 $('shBack').onclick=()=>examTurn(exam.pos,-1)
 $('shNew').onclick=()=>{
  if(confirm('将放弃当前模拟卷进度，重新随机抽取 70 单选 + 30 多选，确定吗？'))startExam(true)
 }
 $('shSubmit').onclick=confirmSubmitExam
 app.querySelector('.examSheet').onclick=e=>{
  const b=e.target.closest('.sheetCell')
  if(b)examTurn(+b.dataset.i,+b.dataset.i<exam.pos?-1:1)
 }
}

function confirmSubmitExam(){
 const c=examCounts()
 const left=c.total-c.done
 if(left>0&&!confirm(`还有 ${left} 道题未作答，确定现在交卷判分吗？`))return
 examStopTimer()
 let singleOk=0,multiOk=0,wrongCount=0
 exam.ids.forEach((id,i)=>{
  const ok=exam.a[i]===Q[id].answer
  if(ok){
   if(i<exam.singleCount)singleOk++
   else multiOk++
  }else wrongCount++
 })
 exam.submitted=true
 exam.score={total:singleOk+multiOk,single:singleOk,multi:multiOk,wrong:wrongCount,max:exam.ids.length}
 exam.reviewFilter=wrongCount?'wrong':'all'
 exam.reviewAt=wrongCount?exam.ids.findIndex((id,i)=>exam.a[i]!==Q[id].answer):0
 saveExam()
 drawExamResult()
}

function examVerdict(score){
 if(score>=90)return '状态很稳，上考场可以直接拿下。'
 if(score>=80)return '基础扎实，把这几道错题过一遍就更踏实了。'
 if(score>=60)return '已经过线，重点复盘多选题和易混知识点，提分很快。'
 return '考前暴露盲区就是最好的收获，先逐题看一遍错题解析吧。'
}

function drawExamResult(){
 sync.hidden=true
 const sc=exam.score||{total:0,single:0,multi:0,wrong:exam.ids.length,max:exam.ids.length}
 const indices=(filter)=>{
  const out=[]
  exam.ids.forEach((id,i)=>{
   const ok=exam.a[i]===Q[id].answer
   if(filter==='all'||(filter==='wrong'&&!ok)||(filter==='flag'&&examMarked(i)))out.push(i)
  })
  return out
 }
 const filter=exam.reviewFilter||'wrong'
 const list=indices(filter)
 if(!list.includes(exam.reviewAt))exam.reviewAt=list.length?list[0]:-1
 const wrongCount=indices('wrong').length,flagCount=indices('flag').length

 const cell=(i)=>{
  const ok=exam.a[i]===Q[exam.ids[i]].answer
  const flag=examMarked(i)
  const active=exam.reviewAt===i
  const muted=!list.includes(i)
  return `<button type="button" class="sheetCell ${ok?'ok':'bad'}${flag?' flagged':''}${active?' current':''}${muted?' muted':''}" data-i="${i}">${i+1}</button>`
 }
 const singleCells=Array.from({length:exam.singleCount},(_,i)=>cell(i)).join('')
 const multiCells=Array.from({length:exam.multiCount},(_,i)=>cell(exam.singleCount+i)).join('')

 app.innerHTML=`
  <article class="examReport">
   <div class="reportHero">
    <div class="scoreRing">
     <small>${esc(who)} · 模拟成绩</small>
     <strong>${sc.total}<span> / ${sc.max}</span></strong>
    </div>
    <div class="reportMeta">
     <h2>${examVerdict(sc.total)}</h2>
     <div class="reportStats">
      <span>单选 <b>${sc.single} / ${exam.singleCount}</b></span>
      <span>多选 <b>${sc.multi} / ${exam.multiCount}</b></span>
      <span>答错 <b>${wrongCount} 题</b></span>
      <span>用时 <b>${formatDuration(exam.elapsed)}</b></span>
     </div>
     <div class="reportActions">
      <button id="exAgain" class="main">再来一套新卷（70+30）</button>
      <button id="exToPractice">返回随机练习</button>
     </div>
    </div>
   </div>
   <div class="reviewTabs" role="tablist">
    <button type="button" data-f="wrong" class="${filter==='wrong'?'on':''}">只看错题 (${wrongCount})</button>
    <button type="button" data-f="flag" class="${filter==='flag'?'on':''}">存疑题目 (${flagCount})</button>
    <button type="button" data-f="all" class="${filter==='all'?'on':''}">全部题目 (${exam.ids.length})</button>
   </div>
   <h3>一、单选题（1–${exam.singleCount}）</h3>
   <div class="sheetGrid compact">${singleCells}</div>
   <h3>二、多选题（${exam.singleCount+1}–${exam.ids.length}）</h3>
   <div class="sheetGrid compact">${multiCells}</div>
  </article>
  <div id="examReviewBox"></div>`
 scrollTo(0,0)

 $('exAgain').onclick=()=>startExam(true)
 $('exToPractice').onclick=leaveExamToPractice
 app.querySelectorAll('.reviewTabs button').forEach(b=>{
  b.onclick=()=>{
   exam.reviewFilter=b.dataset.f
   const nextList=indices(exam.reviewFilter)
   exam.reviewAt=nextList.length?nextList[0]:-1
   saveExam()
   drawExamResult()
  }
 })
 app.querySelector('.examReport').addEventListener('click',e=>{
  const b=e.target.closest('.sheetCell')
  if(!b)return
  const idx=+b.dataset.i
  if(!list.includes(idx))exam.reviewFilter='all'
  exam.reviewAt=idx
  saveExam()
  renderExamReview(idx)
  app.querySelectorAll('.sheetCell.current').forEach(x=>x.classList.remove('current'))
  b.classList.add('current')
  $('examReviewBox').scrollIntoView({behavior:motionAllowed()?'smooth':'instant',block:'start'})
 })
 if(exam.reviewAt>=0)renderExamReview(exam.reviewAt)
 else $('examReviewBox').innerHTML='<article class="emptyReview"><p>'+(filter==='wrong'?'本套模拟卷全部答对，没有错题！':'当前筛选下没有题目。')+'</p></article>'
}

function renderExamReview(idx){
 const box=$('examReviewBox')
 if(!box||idx<0||idx>=exam.ids.length)return
 const q=Q[exam.ids[idx]],m=q.answer.length>1,chosen=exam.a[idx]||''
 const filter=exam.reviewFilter||'all'
 const list=[]
 exam.ids.forEach((id,i)=>{
  const ok=exam.a[i]===Q[id].answer
  if(filter==='all'||(filter==='wrong'&&!ok)||(filter==='flag'&&examMarked(i)))list.push(i)
 })
 const posInList=list.indexOf(idx)
 const prevIdx=posInList>0?list[posInList-1]:-1
 const nextIdx=posInList>=0&&posInList<list.length-1?list[posInList+1]:-1

 box.innerHTML=`
  <article class="question submitted ${m?'multi':'single'}">
   <div class="examHead">
    <div class="type"><span class="mark" aria-hidden="true"></span><strong>${m?'多选题':'单选题'}</strong><span class="rule">第 ${idx+1} / ${exam.ids.length} 题${examMarked(idx)?' · 曾标存疑':''}</span></div>
    <div class="reviewStep">
     <button type="button" id="rvPrev" ${prevIdx<0?'disabled':''}>上一题</button>
     <button type="button" id="rvNext" ${nextIdx<0?'disabled':''}>下一题</button>
    </div>
   </div>
   <small>原卷第 ${q.page} 页　/　${q.num} 题</small>
   <h2>${esc(q.title)}</h2>
   ${q.opts.map(optionMarkup).join('')}
   <section>${explain(q,chosen)}</section>
  </article>`
 box.querySelectorAll('.opt').forEach((b,j)=>{
  const letter='ABCDEFG'[j],correct=q.answer.includes(letter),picked=chosen.includes(letter)
  b.disabled=true
  b.className='opt '+(correct?'yes':picked?'no':'')
  b.setAttribute('aria-pressed',String(picked))
  b.querySelector('path').setAttribute('d',correct?'M8 14l4 4 8-9':'M9 9l10 10M19 9L9 19')
 })
 if($('rvPrev'))$('rvPrev').onclick=()=>{
  exam.reviewAt=prevIdx;saveExam();renderExamReview(prevIdx)
  app.querySelectorAll('.sheetCell').forEach(x=>x.classList.toggle('current',+x.dataset.i===prevIdx))
 }
 if($('rvNext'))$('rvNext').onclick=()=>{
  exam.reviewAt=nextIdx;saveExam();renderExamReview(nextIdx)
  app.querySelectorAll('.sheetCell').forEach(x=>x.classList.toggle('current',+x.dataset.i===nextIdx))
 }
}
