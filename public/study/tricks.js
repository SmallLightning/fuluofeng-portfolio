// Calculate on the authenticated bank only. Keep actual options in their original order.
function makeHints(bank){
 const letters='ABCDEFG',clean=x=>x.replace(/[^\p{L}\p{N}]/gu,'')
 const count=new Map(),lengths=[[0,0],[0,0]],stats=new Map()
 const anchors='根本途径 根本要求 根本任务 根本保证 根本目的 根本原则 根本问题 根本立场 本质要求 本质属性 首要任务 首要问题 核心要义 核心内容 鲜明主题 鲜明特点 主要矛盾 主要任务 主要内容 重要法宝 根本动力 重要保障 历史起点 历史方位 出发点 落脚点 关键 主题 主线 前提 首次 第一次 最早 标志 阶段 目标 核心 实质 基础 方针 战略 灵魂 保障 根本'.split(' ')
 function edge(q,fn){
  const sizes=q.opts.map(x=>clean(x).length),i=sizes.indexOf(fn(...sizes))
  return i===sizes.lastIndexOf(sizes[i])?i:-1
 }
 function words(x){
  return [...new Set(x.match(/始终|必须|根本|唯一|所有|完全|决定性|一切|只能|绝对|全部|核心|最重要|彻底|任何|只要|只有|首要|主要|基本|关键|基础|本质|第一|人民|全面|坚持|发展|改革|创新|现代化|领导|经济|政治|建设|社会|文化|道路|制度|理论|中心|安全|共同富裕|独立自主|中国特色社会主义/g)||[])]
 }
 for(const q of bank){
  const single=q.answer.length===1
  if(single)[Math.max,Math.min].forEach((f,k)=>{
   const j=edge(q,f);if(j<0)return
   lengths[k][1]++;lengths[k][0]+=Number(q.answer===letters[j])
  })
  const group=q.opts.length+'项'+(single?'单':'多')
  if(!count.has(group))count.set(group,[])
  count.get(group).push(q.answer.length)
  if(/不属于|错误|不正确|不包括|不符合|不是|有误/.test(q.title))continue
  q.opts.forEach((o,j)=>words(o).forEach(w=>{
    let key=group+w
    const a=stats.get(key)||[0,0];a[1]++;a[0]+=Number(q.answer.includes(letters[j]));stats.set(key,a)
  }))
 }
 const short=q=>q.opts.length===4&&q.answer.length===1&&clean(q.title).length<=15
 const shortBank=bank.filter(short)
 const split=[...'ABCD'].map(l=>l+' '+shortBank.filter(q=>q.answer===l).length).join('、')
 const cache=new Map()
 function hint(q){
  if(cache.has(q))return cache.get(q)
  const right=q.opts.filter((_,j)=>q.answer.includes(letters[j])),single=right.length===1
  const group=q.opts.length+'项'+(single?'单':'多')
  const stem=q.title.replace(/[（(][\s　]*[)）]|[，。、：；？“”]/g,'').replace(/(是|指|包括|有|为|的|在|体现了|主要有)+$/,'')
  const reverse=q.title.match(/不属于|错误|不正确|不包括|不符合|不是|有误/)
  const clue=reverse?reverse[0]:anchors.find(w=>stem.includes(w))||stem.slice(-10)
  const traps=q.opts.map((x,i)=>({x,i})).filter(({i})=>!q.answer.includes(letters[i]))
  const focus=reverse?'题干问「'+clue+'」，要找例外。':stem.includes(clue)&&clue.length>=2&&anchors.includes(clue)?'题眼是「'+clue+'」。':''
  const summary='选 '+[...q.answer].join('、')+'　'+q.note.trim()
  const reasons=[]
  if(single)reasons.push(focus+'记住「'+right[0]+'」。')
  else if(right.join('').length<55)reasons.push(focus+'把「'+right.join('」「')+'」放在一起记。')
  else if(focus)reasons.push(focus)
  if(traps.length){
   const chars=new Set(right.join(''))
   const overlap=x=>[...new Set(clean(x))].filter(c=>chars.has(c)).length
   const ordered=traps.sort((a,b)=>overlap(b.x)-overlap(a.x))
   for(const {i} of ordered.slice(0,!single&&traps.length<=2?2:1)){
    const reason=q.why[i].split('结合题干判断')[0].replace(/^关联考点[：:]/,'')
    if(single&&reason.includes('题库采用')){
     let a=right[0],b=q.opts[i]
     while(a.length>3&&b.length>3&&a.at(-1)===b.at(-1)){a=a.slice(0,-1);b=b.slice(0,-1)}
     reasons.push('易混点在 '+letters[i]+' 项。分清「'+a+'」和「'+b+'」。')
    }else reasons.push('排除 '+letters[i]+' 项。'+reason)
   }
  }else if(!single)reasons.push('这道题的选项全部符合题意，别漏选。')
  const lines=[]
  if(single){
   for(const [k,f] of [Math.max,Math.min].entries()){
    const j=edge(q,f),[a,n]=lengths[k]
    if(j<0||n<10)continue
    const hit=q.answer===letters[j]
    lines.push('本题选最'+(k?'短':'长')+'的 '+letters[j]+(hit?' 能中':' 会错')+'。本科有唯一最'+(k?'短':'长')+'项的单选里，命中 '+a+'/'+n+'（'+Math.round(a/n*100)+'%）。')
    break
   }
  }else{
   const a=count.get(group),n=a.filter(v=>v===right.length).length
   if(a.length>=10)lines.push('本科 '+a.length+' 道 '+q.opts.length+' 项多选里，有 '+n+' 道选 '+right.length+' 项。')
  }
  if(!reverse){
   const signals=[]
   q.opts.forEach((o,j)=>words(o).forEach(w=>{
    const [a,n]=stats.get(group+w),rate=a/n
    if(n>=10&&(rate>=.78||rate<=.22))signals.push([w,a,n,Math.abs(rate-.5),j])
   }))
   const best=signals.sort((a,b)=>b[3]-a[3]||b[2]-a[2])[0]
   if(best){
    const [w,a,n,,j]=best
    lines.push('同科同题型、同选项数，剔除常见反问后，含「'+w+'」的选项有 '+a+'/'+n+' 入选。本题 '+letters[j]+(q.answer.includes(letters[j])?' 要选。':' 不选。'))
   }
  }
  if(short(q))lines.push('短题别押字母。按原选项顺序，题干不超过 15 字的四选一共 '+shortBank.length+' 题，答案分布为 '+split+'。')
  const data=lines.length?'<details class="patterns"><summary>题库规律与命中率</summary>'+
   lines.map(x=>'<p>'+esc(x)+'</p>').join('')+'<small>仅据本题库归纳，含本题。长度忽略标点和空格，不能预测新题。</small></details>':''
  const html='<aside class="hint"><div class="hint-title">邪修速记</div>'+
   '<strong class="takeaway">'+esc(summary)+'</strong>'+
   reasons.map(x=>'<p>'+esc(x)+'</p>').join('')+data+'</aside>'
  cache.set(q,html);return html
 }
 return hint
}
