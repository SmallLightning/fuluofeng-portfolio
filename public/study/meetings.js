const MEETING_YEARS={
 '一大':1921,'二大':1922,'三大':1923,'四大':1925,'五大':1927,'八七会议':1927,'六大':1928,
 '古田会议':1929,'遵义会议':1935,'瓦窑堡会议':1935.9,'洛川会议':1937,'六届六中全会':1938,
 '七大':1945,'七届二中全会':1949,'七届四中全会':1954,'八大':1956,'七千人大会':1962,
 '十一届三中全会':1978,'十二大':1982,'十三大':1987,'十三届四中全会':1989,
 '十四大':1992,'十四届三中全会':1993,'十四届四中全会':1994,
 '十五大':1997,'十六大':2002,'十六届三中全会':2003,'十七大':2007,
 '十八大':2012,'十八届三中全会':2013,'十八届四中全会':2014,'十八届五中全会':2015,'十八届六中全会':2016,
 '十九大':2017,'十九届三中全会':2018,'十九届四中全会':2019,'十九届五中全会':2020,'十九届六中全会':2021,
 '二十大':2022,'二十届三中全会':2024,'二十届四中全会':2025,'二十届五中全会':2026
}
const _rePlenary=/(?:二十|十[一二三四五六七八九]|[一二三四五六七八九])届[一二三四五六七八九]中全会/g
const _reHigh=/(?:二十|十[一二三四五六七八九])大/g
const _reLow=/(?:中共|党的)([一二三四五六七八九十])大|(?<![十二一二三四五六七八九])([七八])大(?=[召提通确明指作改把将的报党])/g
const _reNamed=/遵义会议|古田会议|八七会议|瓦窑堡会议|洛川会议|七千人大会/g

function extractMeetings(q){
 const text=q.title+' '+q.opts.join(' ')
 const hits=new Set()
 for(const m of text.matchAll(_rePlenary))hits.add(m[0])
 for(const m of text.matchAll(_reHigh))hits.add(m[0])
 for(const m of text.matchAll(_reLow))hits.add((m[1]||m[2])+'大')
 for(const m of text.matchAll(_reNamed))hits.add(m[0])
 return [...hits].sort((a,b)=>(MEETING_YEARS[a]||9999)-(MEETING_YEARS[b]||9999))
}
function meetingYearText(name){
 const y=MEETING_YEARS[name]
 return y?String(Math.floor(y)):''
}
function collectMeetings(bank){
 const items=[],counts=new Map()
 bank.forEach((q,id)=>{
  const tags=extractMeetings(q)
  if(!tags.length)return
  items.push({id,q,tags})
  tags.forEach(t=>counts.set(t,(counts.get(t)||0)+1))
 })
 const tags=[...counts.keys()].sort((a,b)=>(MEETING_YEARS[a]||9999)-(MEETING_YEARS[b]||9999))
 return {items,tags,counts}
}

let meetState={tag:'all',mode:'study',query:'',expandAll:false,quiz:{}}

function openMeetings(){
 if(typeof examPause==='function')examPause()
 sync.hidden=true
 meetState={tag:'all',mode:'study',query:'',expandAll:false,quiz:{}}
 drawMeetings()
}

function drawMeetings(){
 const data=collectMeetings(Q)
 const {items,tags,counts}=data
 const filterText=meetState.query.trim()
 const filtered=items.filter(({q,tags:tlist})=>{
  if(meetState.tag!=='all'&&!tlist.includes(meetState.tag))return false
  if(!filterText)return true
  const hay=q.title+' '+q.opts.join(' ')+' '+tlist.map(t=>t+meetingYearText(t)).join(' ')
  return hay.includes(filterText)
 })

 const chips=[`<button type="button" class="meetChip${meetState.tag==='all'?' on':''}" data-tag="all">全部会议 <b>${items.length}</b></button>`]
  .concat(tags.map(t=>{
   const y=meetingYearText(t)
   return `<button type="button" class="meetChip${meetState.tag===t?' on':''}" data-tag="${esc(t)}">${esc(t)}${y?' <small>'+y+'</small>':''} <b>${counts.get(t)}</b></button>`
  })).join('')

 app.innerHTML=`
  <article class="meetBox">
   <div class="meetTop">
    <div>
     <h2>${esc(who)} · 会议专题</h2>
     <p>按时间先后汇总题干与选项中涉及的党代会、中央全会与重要会议（共 ${items.length} 题）</p>
    </div>
    <div class="meetActions">
     <button type="button" id="meetBack">返回练习</button>
    </div>
   </div>
   <div class="meetControls">
    <div class="meetMode" role="tablist" aria-label="查看模式">
     <button type="button" data-m="study" class="${meetState.mode==='study'?'on':''}">背题查看</button>
     <button type="button" data-m="quiz" class="${meetState.mode==='quiz'?'on':''}">自测刷题</button>
    </div>
    <input type="search" id="meetSearch" value="${esc(meetState.query)}" placeholder="搜会议名、年份或关键词（如 十九大 / 三中 / 2021）" aria-label="搜索会议题目">
    ${meetState.mode==='study'?'<button type="button" id="meetToggleAll">'+(meetState.expandAll?'收起全部解析':'展开全部解析')+'</button>':''}
   </div>
   <div class="meetChips" role="group" aria-label="按会议筛选">${chips}</div>
   <div class="meetSummary">当前显示 <b>${filtered.length}</b> 题${meetState.tag!=='all'?' · '+esc(meetState.tag)+(meetingYearText(meetState.tag)?'（'+meetingYearText(meetState.tag)+'年）':''):''}</div>
  </article>
  <div id="meetList"></div>`

 $('meetBack').onclick=()=>{sync.hidden=false;if(dirty)flush();else sync.textContent='已同步 ✓';turnPage(s.pos??0,-1)}
 app.querySelectorAll('.meetMode button').forEach(b=>{
  b.onclick=()=>{meetState.mode=b.dataset.m;drawMeetings()}
 })
 if($('meetToggleAll'))$('meetToggleAll').onclick=()=>{
  meetState.expandAll=!meetState.expandAll
  drawMeetings()
 }
 const searchInput=$('meetSearch')
 searchInput.oninput=()=>{
  meetState.query=searchInput.value
  renderMeetList(data)
 }
 app.querySelector('.meetChips').onclick=e=>{
  const b=e.target.closest('.meetChip')
  if(!b)return
  meetState.tag=b.dataset.tag
  drawMeetings()
 }
 renderMeetList(data)
}

function renderMeetList(data){
 const listEl=$('meetList')
 if(!listEl)return
 const filterText=meetState.query.trim()
 const filtered=data.items.filter(({q,tags:tlist})=>{
  if(meetState.tag!=='all'&&!tlist.includes(meetState.tag))return false
  if(!filterText)return true
  const hay=q.title+' '+q.opts.join(' ')+' '+tlist.map(t=>t+meetingYearText(t)).join(' ')
  return hay.includes(filterText)
 })
 const sumEl=app.querySelector('.meetSummary')
 if(sumEl)sumEl.innerHTML=`当前显示 <b>${filtered.length}</b> 题${meetState.tag!=='all'?' · '+esc(meetState.tag)+(meetingYearText(meetState.tag)?'（'+meetingYearText(meetState.tag)+'年）':''):''}`

 if(!filtered.length){
  listEl.innerHTML='<article class="emptyReview"><p>没有找到匹配的会议题目。</p></article>'
  return
 }

 listEl.innerHTML=filtered.map(({id,q,tags:tlist},idx)=>{
  const m=q.answer.length>1
  const badges=tlist.map(t=>{
   const y=meetingYearText(t)
   const hi=meetState.tag===t?' activeTag':''
   return `<span class="meetTag${hi}">${esc(t)}${y?' · '+y:''}</span>`
  }).join('')

  if(meetState.mode==='study'){
   const optsHtml=q.opts.map((o,j)=>{
    const l='ABCDEFG'[j],ok=q.answer.includes(l)
    return `<div class="meetOpt${ok?' yes':''}"><span class="letter">${l}</span><span class="choice">${esc(o)}</span></div>`
   }).join('')
   return `<article class="question meetCard ${m?'multi':'single'}" data-qid="${id}">
    <div class="meetCardHead">
     <div class="type"><strong>${m?'多选题':'单选题'}</strong><span class="rule">答案：${q.answer}</span></div>
     <div class="meetTags">${badges}</div>
    </div>
    <small>第 ${idx+1} 题 · 原卷第 ${q.page} 页 / ${q.num} 题</small>
    <h2>${esc(q.title)}</h2>
    <div class="meetOpts">${optsHtml}</div>
    <details class="meetExplain"${meetState.expandAll?' open':''} data-qid="${id}">
     <summary>查看考点背景与逐项解析</summary>
     <div class="meetExplainBody">${meetState.expandAll?explain(q,q.answer):''}</div>
    </details>
   </article>`
  }

  const picked=meetState.quiz[id]||''
  const optsHtml=q.opts.map((o,j)=>{
   const l='ABCDEFG'[j]
   if(picked){
    const ok=q.answer.includes(l),ch=picked.includes(l)
    return `<button type="button" class="opt ${ok?'yes':ch?'no':''}" disabled><span class="letter">${l}</span><span class="choice">${esc(o)}</span></button>`
   }
   return `<button type="button" class="opt" data-l="${l}"><span class="letter">${l}</span><span class="choice">${esc(o)}</span></button>`
  }).join('')
  return `<article class="question meetCard ${m?'multi':'single'}${picked?' submitted':''}" data-qid="${id}">
   <div class="meetCardHead">
    <div class="type"><strong>${m?'多选题':'单选题'}</strong><span class="rule">${m?'多选 · 选全得分':'单选 · 点击即判'}</span></div>
    <div class="meetTags">${badges}</div>
   </div>
   <small>第 ${idx+1} 题 · 原卷第 ${q.page} 页 / ${q.num} 题</small>
   <h2>${esc(q.title)}</h2>
   ${optsHtml}
   ${!picked&&m?'<footer><small>请选择至少 2 项</small><button type="button" class="main meetSubmit" disabled>提交答案</button></footer>':''}
   <section>${picked?explain(q,picked):''}</section>
  </article>`
 }).join('')

 if(meetState.mode==='study'){
  listEl.querySelectorAll('details.meetExplain').forEach(det=>{
   det.addEventListener('toggle',()=>{
    if(!det.open)return
    const body=det.querySelector('.meetExplainBody')
    if(!body.innerHTML){
     const q=Q[+det.dataset.qid]
     body.innerHTML=explain(q,q.answer)
    }
   })
  })
 }else{
  listEl.querySelectorAll('article.meetCard').forEach(card=>{
   const id=+card.dataset.qid,q=Q[id],m=q.answer.length>1
   if(meetState.quiz[id])return
   const bs=[...card.querySelectorAll('.opt')]
   const btn=card.querySelector('.meetSubmit')
   const submitChoice=(val)=>{
    meetState.quiz[id]=val
    card.classList.add('submitted')
    bs.forEach((b,j)=>{
     const l='ABCDEFG'[j],ok=q.answer.includes(l),ch=val.includes(l)
     b.disabled=true
     b.className='opt '+(ok?'yes':ch?'no':'')
    })
    card.querySelector('footer')?.remove()
    card.querySelector('section').innerHTML=explain(q,val)
   }
   bs.forEach(b=>{
    b.onclick=()=>{
     if(!m){submitChoice(b.dataset.l);return}
     b.classList.toggle('on')
     const val=bs.filter(x=>x.classList.contains('on')).map(x=>x.dataset.l).join('')
     if(btn){
      btn.disabled=val.length<2
      btn.previousElementSibling.textContent=val?'已选 '+val:'请选择至少 2 项'
     }
    }
   })
   if(btn)btn.onclick=()=>{
    const val=bs.filter(x=>x.classList.contains('on')).map(x=>x.dataset.l).join('')
    if(val.length>=2)submitChoice(val)
   }
  })
 }
}
