const projects = [
  {id:"kernel", title:"算子破界", type:"游戏", genre:"动作策略游戏", src:"media/kernel.jpg", thumb:"media/keyart.jpg", url:"kernel.html",
   hook:"把算法装进战机。在前线突袭，回防时布塔，再升空追击突围的敌人。",
   note:"我选定了计算机算法这个主题，提出让敌人绕后、玩家回援防火墙，再驾驶战机追击的玩法。开发中使用了 AI 辅助编程和音乐生成。",
   extra:"试玩版为 V21。无尽模式每过五波可以接一次悬赏，试试在十秒内击破下一组首领。下方按钮播放上一版的实机演示。",
   video:"media/kernel-v20.mp4", movie:"看 V20 演示"},
  {id:"dream", title:"梦境修复师",type:"游戏",genre:"梦境冒险游戏",src:"dream/assets/echo-grotto-moonlit.jpg",url:"dream/index.html",
   hook:"换一个维度，让断开的路重新相连。穿过五重梦境，找回遗失的天空。",
   note:"我负责世界观、玩法设计、H5 可玩版本和演示材料。借助 AI 制作后，我反复调整了触屏操作、新手引导和存档。",
   extra:"第一关可以试着切换空间维度，观察原本够不到的平台如何连在一起。后面的梦境会从解谜转到追逐、飞行和首领战。",
   video:"media/dream.mp4",movie:"看试玩录像"},
  {id:"jinyi",title:"锦衣听辞",type:"游戏",genre:"明代探案游戏",src:"jinyi/assets/menu_hero_bg.png",url:"jinyi/index.html",
   hook:"一枚玉圭牵出定陵疑案。提灯取证，比对供词，在嫌犯逃走前追上他。",
   note:"这是两人团队「浮落归尘」为第一届锦衣黑客松创作的游戏。我参与原型制作，跟进定陵案的追逐玩法迭代和演示验证。",
   extra:"从第一卷开始，留心证物与口供互相矛盾的地方。破案之后还有永陵和宣德宝殿两卷。"},
  {id:"ink",title:"一川烟雨",type:"影像",genre:"水墨短片",src:"media/ink.png",video:"media/ink.mp4",action:"播放短片",
   hook:"用一分钟，沿着水墨长卷走过山岚、竹岸与暮色。",
   note:"山水之间，舟和鹤把视线从近岸带向远处。画面以分层绘制的山水为底，用程序控制水面、烟雨和镜头运动。",
   extra:"时长约 60 秒。这个版本采用 ACE-Step 辅助制作的《泛舟》配乐。"},
  {id:"water",title:"水安智感",type:"实验",genre:"水位辨识仿真",src:"media/water.jpg",url:"water.html",action:"进入实验",
   hook:"传感器读数升高，水位真的上涨了吗？",
   note:"漂浮物也会改变超声读数。这个实验台把主水槽和小腔连在一起，模拟一次排水后两边水位的变化。",
   extra:"保持排水量不变，分别试试通畅、半堵和闭阀，观察三条响应曲线。页面展示的是仿真结果，尚不能代替现场测量。"},
  {id:"notice",title:"温大通知簿",type:"应用",genre:"校园效率工具",url:"notice/index.html",action:"体验原型",
   hook:"把一条校园通知里的报名截止和活动日期分开，核对后存进待办。",
   note:"我发起项目并负责需求梳理与交互设计。最容易出错的一步是同一段话中有多个日期，所以把提取结果交给用户核对，并保留原文入口。",
   extra:"试着粘贴「工作坊 12 月 20 日举行，请在 12 月 15 日前报名」。公开预览使用历史通知快照，个人待办保存在当前浏览器。"},
  {id:"proxima",title:"飞往比邻星",type:"实验",genre:"相对论交互实验",src:"media/proxima.jpg",url:"proxima.html",action:"开始航行",
   hook:"飞过 4.24 光年，地球和飞船各自过去了多久？",
   note:"把地球和飞船的时钟放在同一条航线下方，速度越接近光速，两只钟的差距越明显。",
   extra:"出发后试着给地球写一封信。改变发信时机，看看能不能在抵达比邻星之前收到回信。"},
  {id:"geo",title:"空间智能 Agent",type:"应用",genre:"地图检索原型",url:"https://github.com/SmallLightning/geo-agent",action:"查看源码",
   hook:"从杭州东站出发，步行能到、人均一百元以内的餐厅有哪些？",
   note:"先把出发地点、预算和出行方式从问句中拆出来，再用高德地图检索候选地点，按条件筛选并给出路线和时间。",
   extra:"模型不可用时可以用规则解析，没有地图密钥时可用录制的快照复现检索过程。代码仓库中有运行说明。"}
];
const $=s=>document.querySelector(s), games=projects.slice(0,3);
let current=0;
const dlg=$("dialog");
const images=p=>p.id==="notice" ? '<div class="paper"><b>温</b><div><strong>今日待办</strong><small>创意编程工作坊</small></div><em>12 / 15</em></div>' :
p.id==="geo" ? '<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="none" stroke="#41656d" stroke-width="18" d="M-5 180L265 -10M30 0L300 210M260 220L365 66M-5 80L366 115M90 225L190 -10"/><path fill="none" stroke="#569aab" stroke-width="29" d="M-5 27Q145 20 165 125T380 135"/><path fill="none" stroke="#ffd679" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" d="M67 150L147 95L224 100L275 46"/><circle cx="67" cy="150" r="10" fill="#fbf8e9"/><path fill="#ffb760" d="M275 69Q235 22 275 20Q315 22 275 69"/><circle cx="275" cy="37" r="6" fill="#214551"/></svg>' :
'<img class="bg" loading="lazy" src="'+(p.thumb||p.src)+'" alt="">'+(p.id==="dream"?'<img class="weaver" loading="lazy" src="dream/assets/boss-weaver.png" alt="">':'');
function selectGame(i){
 current=(i+games.length)%games.length;
 const p=games[current], scene=$("#scene");
 scene.className=p.id+" picture";
 scene.innerHTML=p.id==="kernel"?'<img class="bg" src="'+p.src+'" alt="">':images(p);
 $("#genre").textContent=p.genre; $("h1").textContent=p.title; $("#hook").textContent=p.hook; $("#start").href=p.url;
 [...$("#dots").children].forEach((b,n)=>b.setAttribute("aria-pressed",current===n));
}
games.forEach((p,i)=>{
 const b=document.createElement("button");
 b.setAttribute("aria-label","展示"+p.title);
 b.title=p.title; b.onclick=()=>selectGame(i);
 b.setAttribute("aria-pressed",i===0); $("#dots").append(b);
});
$("#prev").onclick=()=>selectGame(current-1);
$("#next").onclick=()=>selectGame(current+1);
let origin;
$(".stage").addEventListener("touchstart",e=>origin=e.touches[0],{passive:true});
$(".stage").addEventListener("touchend",e=>{
 if(!origin)return;
 const t=e.changedTouches[0],d=origin.clientX-t.clientX;
 if(Math.abs(d)>55&&Math.abs(d)>Math.abs(origin.clientY-t.clientY)*1.5)selectGame(current+Math.sign(d));
 origin=null;
});
function play(p){
 const v=document.createElement("video");
 v.controls=true;v.playsInline=true;v.src=p.video;
 $("#screen").replaceChildren(v);
 v.play().catch(()=>{});dlg.scrollTop=0;
}
let returnHash="";
function show(p,auto=false){
 const hash="#work-"+p.id;
 if(!dlg.open)returnHash=location.hash.startsWith("#work-")?"":location.hash;
 if(location.hash!==hash)history.replaceState(null,"",hash);
 $("#kind").textContent=p.genre;
 $("#title").textContent=p.title;
 $("#screen").className=p.id+" picture";
 $("#screen").innerHTML=images(p);
 $("#notes").innerHTML="<p>"+p.note+"</p><p>"+p.extra+"</p>";
 const links=$("#links"); links.replaceChildren();
 if(p.url){
 const a=document.createElement("a");a.className="gold";a.href=p.url;a.target="_blank";a.rel="noopener";a.textContent=p.action||"立即试玩";links.append(a);
 }
 if(p.video){
 const b=document.createElement("button");b.textContent=p.movie||p.action;if(!p.url)b.className="gold";
 b.onclick=()=>play(p);links.append(b);
 }
 dlg.showModal(); dlg.scrollTop=0;
 if(auto)play(p);
}
$("#read").onclick=()=>show(games[current]);
$(".close").onclick=()=>dlg.close();
dlg.addEventListener("click",e=>{if(e.target===dlg&&(e.clientX<dlg.getBoundingClientRect().left||e.clientX>dlg.getBoundingClientRect().right||e.clientY<dlg.getBoundingClientRect().top||e.clientY>dlg.getBoundingClientRect().bottom))dlg.close()});
dlg.onclose=()=>{
 $("#screen").replaceChildren();
 if(location.hash.startsWith("#work-"))history.replaceState(null,"",returnHash||location.pathname+location.search);
};
function openLink(){
 const p=projects.find(item=>location.hash==="#work-"+item.id);
 if(p)show(p);
 else if(dlg.open)dlg.close();
}
window.addEventListener("hashchange",openLink);
projects.forEach(p=>{
 const el=document.createElement("section");
 el.dataset.type=p.type;
 el.innerHTML='<button class="card"><span class="picture '+p.id+'">'+images(p)+'</span><strong>'+p.title+'</strong><span class="desc">'+p.hook+'</span></button><div class="bottom"><button>项目详情</button>'+(p.url?'<a href="'+p.url+'" rel="noopener" target="_blank">'+(p.action||"立即试玩")+' ↗</a>':'<button>播放短片 ▷</button>')+'</div>';
 el.querySelector(".card").onclick=el.querySelector(".bottom button").onclick=()=>show(p);
 if(!p.url)el.querySelector(".bottom button:last-child").onclick=()=>show(p,true);
 $("#grid").append(el);
});
["全部","游戏","应用","实验","影像"].forEach((label,i)=>{
 const b=document.createElement("button");b.textContent=label;b.setAttribute("aria-pressed",!i);
 b.onclick=()=>{
 for(const x of $("#filters").children)x.setAttribute("aria-pressed",x===b);
 for(const x of $("#grid").children)x.hidden=!!i&&x.dataset.type!==label;
 };$("#filters").append(b);
});
openLink();
