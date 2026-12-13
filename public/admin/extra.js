document.querySelector('.note').insertAdjacentHTML('beforebegin', `<style>
#clear[hidden]{display:none}
#now{color:#087c62;font-size:14px;font-weight:500;margin-left:14px}#now i{background:#13c29c;box-shadow:0 0 0 4px #13c29c22}
#more{margin-top:18px}#more h2{margin-bottom:9px}#more p{line-height:1.65;margin:8px 0}#map{width:100%;background:#f3f8f4;border-radius:14px;margin-top:14px}
#places{display:flex;gap:12px;flex-wrap:wrap;margin:9px 0}#places button{padding:5px 8px;font-size:12px}
#places button.active{background:#0a806e;color:white}
#warning{font-size:34px;font-weight:bold;color:#96520a;margin:20px 0 8px}
#more .game{display:grid;grid-template-columns:68px 1fr auto;align-items:center;gap:14px;padding:15px 0;border-top:1px solid #eef2ef}
.game b{font:600 21px Georgia;color:#00866d}#input{max-width:100%;font-size:13px}#origin{color:#97611a}
</style>
<div class="grid" id="more">
<section class="card"><div class="row"><h2>游戏体验时长</h2><small>每次体验平均用时</small></div><div id="dur"></div><p>首次操作后计时，切到后台或连续 60 秒无操作便暂停。含菜单操作，按页面会话估算。</p></section>
<section class="card"><h2>实时在线</h2><div id="people" style="font:600 42px Georgia;color:#00866d;margin:24px 0"></div><p>最近 60 秒内报告过活动的浏览器，多个标签页去重。每 20 秒刷新。</p><small id="updated"></small></section>
<section class="card"><div class="row"><h2>访问来源地图</h2><small>按请求数 · 非访客人数</small></div>
<p id="origin"></p>
<svg id="map" viewBox="0 0 360 176" role="img" aria-label="全球请求分布"><defs><pattern id="dots" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".86" fill="#86c6b5"/></pattern></defs><path id="coast" fill="url(#dots)"/><g id="pins"></g></svg>
<div id="places"></div><small>陆地轮廓 Natural Earth · 参考点 Google Public Data · 按国家或地区汇总</small>
</section>
<section class="card"><h2>疑似自动化请求</h2><small id="scope"></small><div id="warning"></div><div id="signals"></div><p>优先识别敏感路径，再匹配机器人标识。404 单列，可能重叠。结果仅供排查。</p><hr style="border:0;border-top:1px solid #e0ece7">
<p>导入 ESA 访问日志，仅在浏览器里解析。支持 JSON、逐行 JSON、带表头 CSV 或 TSV 及其 gzip 文件。</p>
<input id="input" type="file" multiple><p id="error" role="status"></p><button id="clear" hidden>移除日志</button></section></div>`)
document.querySelector('main h1').insertAdjacentHTML('beforeend','<span id="now"></span>')
document.getElementById('coast').setAttribute('d',landPath)
let batch=null,selected='',latest,reading=0
const get=k=>document.getElementById(k)
function paintExtras(d,live,days){
 const people=live?d.online:7
 get('now').innerHTML='<i></i>'+people+' 在线'+(live?'':' · 模拟')
 get('people').textContent=people
 get('updated').textContent=live?'上次更新 '+new Date().toLocaleTimeString('zh-CN'):'演示数据'
 const games=live?d.games:{kernel:[19,19*512000],dream:[11,11*386000],jinyi:[7,7*243000]}
 get('dur').innerHTML=['kernel','dream','jinyi'].map((w,i)=>{
 const [n,ms]=games[w]||[0,0],sec=Math.round(ms/1000/(n||1))
 return '<div class="game"><img class="art" alt="" src="'+root+'media/'+titles[w][1]+'"><div>'+titles[w][0]+'<br><small>'+(live?n:Math.ceil(n*days/7))+' 次体验</small></div><b>'+(n?Math.floor(sec/60)+'′ '+String(sec%60).padStart(2,'0')+'″':'—')+'</b></div>'
 }).join('')
 latest={d,live,days}
 drawTraffic()
}
function drawTraffic(){
 const {live,d,days}=latest
 const demo={CN:586,US:153,FR:112,BR:60,AU:42,JP:26,GB:23,ZA:21}
 const list=batch?batch.regions:live?{}:demo
 const areas=Object.entries(list).sort((a,b)=>b[1]-a[1])
 const names=new Intl.DisplayNames(['zh-CN'],{type:'region'})
 const label=k=>k==='ZZ'?'未知':names.of(k)||k
 const rows=batch?(selected?batch.stats[selected]:batch.all):live?d.signals:{probe:80,bot:93,other:850,missing:108}
 get('origin').textContent=batch?'已导入 '+batch.total+' 条请求，范围为所选文件全时段。点击地区查看该地区分析。':live?'风眼不存储访客 IP。导入 ESA 日志即可查看线上分布。':'示例请求分布 · 独立于上方访客统计'
 get('pins').replaceChildren()
 get('places').replaceChildren()
 for(const [k,n] of areas){
 const choose=()=>{selected=selected===k?'':k;drawTraffic()}
 if(coords[k]){
 const [x,y]=coords[k],r=2+5*Math.sqrt(n/areas[0][1])
 const g=document.createElementNS('http://www.w3.org/2000/svg','g')
 g.setAttribute('transform','translate('+(180+x)+' '+(90-y)+')')
 g.innerHTML='<circle r="'+(r+3)+'" opacity=".22" fill="#e7a626"/><circle r="'+r+'" stroke="#fff" stroke-width=".8" fill="'+(selected===k?'#06745e':'#e69b23')+'"/><title>'+label(k)+' '+n+'</title>'
 g.style.cursor='pointer';g.onclick=choose;get('pins').append(g)
 }
 const btn=document.createElement('button');btn.textContent=label(k)+' '+n;btn.onclick=choose
 if(selected===k)btn.className='active'
 get('places').append(btn)
 }
 const a=rows.probe||0,b=rows.bot||0,total=a+b+(rows.other||0)
 get('scope').textContent=batch?'导入日志 · '+(selected?label(selected):'全部地区'):live?'导入日志后显示':'演示样本'
 get('warning').textContent=batch?(a+b)+' / '+total:'—'
 get('signals').innerHTML=!batch?'':[['敏感路径请求',a],['机器人标识',b],['404 响应',rows.missing??'未统计'],['单一 IP 最高请求数',rows.peak??'未统计']].map(([k,v])=>'<div class="pair">'+k+'<b>'+v+'</b></div>').join('')
 get('clear').hidden=!batch
}
function fields(s,sep){
 const out=[];let v='',quoted=false
 for(let i=0;i<s.length;i++){
 if(s[i]==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++}else quoted=!quoted}
 else if(!quoted&&s[i]===sep){out.push(v);v=''}else v+=s[i]
 }
 out.push(v);return out
}
function parseLogs(text){
 const raw=text.trim()
 if(raw.startsWith('['))return JSON.parse(raw)
 const lines=raw.split(/\r?\n/).filter(s=>s.trim())
 if(raw.startsWith('{')){try{return [JSON.parse(raw)]}catch{return lines.map(s=>JSON.parse(s))}}
 const sep=lines[0].includes('\t')?'\t':',',headers=fields(lines.shift(),sep)
 return lines.map(s=>Object.fromEntries(fields(s,sep).map((v,i)=>[headers[i],v])))
}
function count(out,row,ips){
 let k=String(row.ClientCountryCode||'ZZ').toUpperCase()
 if(!/^[A-Z]{2}$/.test(k))k='ZZ'
 if(typeof row.ClientRequestURI!=='string')throw Error()
 const path=row.ClientRequestURI.split('?')[0],ua=row.ClientRequestUserAgent||''
 const kind=/\/(?:\.env|\.git\/|actuator\/|server-status|info\.php)/i.test(path)?'probe':/bot|spider|crawler|headless/i.test(ua)?'bot':'other'
 out.total++;out.regions[k]=(out.regions[k]||0)+1
 for(const area of [k,'*']){
 const obj=area==='*'?out.all:(out.stats[k]??={})
 obj[kind]=(obj[kind]||0)+1
 if(row.EdgeResponseStatusCode!=null)obj.missing=(obj.missing||0)+Number(+row.EdgeResponseStatusCode===404)
 if(row.ClientIP&&row.ClientIP!=='-'){
 const id=area+':'+row.ClientIP,num=(ips.get(id)||0)+1
 ips.set(id,num);obj.peak=Math.max(obj.peak||0,num)
 }
 }
}
get('input').onchange=async e=>{
 const turn=++reading,ips=new Map(),out={total:0,regions:{},stats:{},all:{}}
 try{
 let size=0
 for(const file of e.target.files){
 let stream=file.stream()
 if(/\.gz$/i.test(file.name))stream=stream.pipeThrough(new DecompressionStream('gzip'))
 const reader=stream.getReader(),decoder=new TextDecoder();let buf=''
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>32000000){await reader.cancel();throw Error()}buf+=decoder.decode(value,{stream:true})}
 for(const row of parseLogs(buf+decoder.decode()))count(out,row,ips)
 }
 if(!out.total)throw Error()
 if(turn!==reading)return
 batch=out;selected='';get('error').textContent='解析完成，仅地图和请求分析使用导入数据。';drawTraffic()
 }catch{if(turn===reading)get('error').textContent='导入失败，原图未改变。请检查 ClientRequestURI 字段和格式，解压后合计不超过 32 MB。'}
 finally{ips.clear();e.target.value=''}
}
get('clear').onclick=()=>{reading++;batch=null;selected='';get('error').textContent='';drawTraffic()}

