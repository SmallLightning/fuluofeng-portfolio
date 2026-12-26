(() => {
'use strict';
const $ = q => document.querySelector(q);
const root = document.documentElement, stage = $('.stage'), dialog = $('dialog');
const still = () => root.classList.contains('still');
const icons = {游戏:'game',应用:'app',实验:'exp',影像:'film'};
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const pressed = (el, state) => el.setAttribute('aria-pressed', String(state));
const image = (p, thumb=false) => '<img class="art" alt="" src="'+
  ((thumb && p.thumb) || p.src || 'media/'+p.id+'.svg')+'">'+
  (p.id==='dream'?'<img class="figure" src="media/queen.webp" alt="">':'');
const cover = (p, thumb) => '<span class="image">'+image(p, thumb)+'</span>';
const motion = $('#motion');
function updateMotion(){
  motion.title=still()?'开启动效':'关闭动效';
  motion.setAttribute('aria-label', motion.title);
}
updateMotion();
motion.onclick=()=>{
  root.classList.toggle('still');
  try {localStorage.setItem('flf-cycle-motion',still()?'off':'on')}catch{}
  if(still())document.getAnimations().forEach(a=>a.cancel());
  updateMotion();
  dustState();
};
function arrive(el, x=0, y=18, delay=0, duration=520){
  if(still()||!el.animate)return;
  el.getAnimations().filter(a=>a.id==='arrive').forEach(a=>a.cancel());
  el.animate([{opacity:0,translate:x+'px '+y+'px'},{opacity:1,translate:'0px 0px'}],
    {id:'arrive',duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.77,.24,1)'});
}

// Featured games
let current=0;
stage.dataset.art="kernel";
const games=projects.filter(p=>p.type==='游戏').slice(0,3);
const roman=['Kernel Breaker','Dream Restorer','Jinyi Tingci'];
const strip=$('#strip');
games.forEach((p,i)=>{
  if(i)$('#scene').insertAdjacentHTML('beforeend','<div class="view '+p.id+'">'+image(p)+'</div>');
  const b=document.createElement('button');
  b.innerHTML=cover(p);
  b.setAttribute('aria-label',p.title);
  pressed(b,!i);
  b.onclick=()=>select(i);
  strip.append(b);
});
function entrance(dir){
  [...$('.copy').children].forEach((el,i)=>arrive(el,dir*23,dir?5:18,i*52,620));
}
function select(index){
  const dir=Math.sign(index-current);
  if(!dir)return;
  current=(index+games.length)%games.length;
  const p=games[current];
  stage.dataset.focus=p.id;stage.dataset.art=p.id;
  [...strip.children].forEach((b,i)=>{
    pressed(b,i===current);
    $('#scene').children[i].classList.toggle('active',i===current);
  });
  $('#genre').textContent=p.genre;
  $('h1').textContent=p.title;
  $('.roman span').textContent=roman[current];
  $('#hook').textContent=p.hook;
  $('#start').href=p.url;
  $('#number').textContent=String(current+1).padStart(2,'0');
  stage.style.setProperty('--amount',100*(current+1)/games.length+'%');
  entrance(dir);
}
if ($('#storm').hidden) entrance(0);
else {
  const observer=new MutationObserver(()=>{
    if($('#storm').classList.contains('leaving')){
      observer.disconnect();
      entrance(0);
    }
  });
  observer.observe($('#storm'),{attributes:true,attributeFilter:['class']});
}
$('#read').onclick=()=>show(games[current],false,$('#read'));
$('#prev').onclick=()=>select(current-1);
$('#next').onclick=()=>select(current+1);
document.addEventListener('keydown', e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||dialog.open||!$('#storm').hidden||stage.getBoundingClientRect().bottom<innerHeight*.35)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();select(current+(e.key==='ArrowLeft'?-1:1));
  }
});
let origin;
stage.addEventListener('touchstart', e=>{
  origin=e.touches.length===1?e.touches[0]:null;
},{passive:true});
stage.addEventListener('touchend',e=>{
  if(!origin)return;
  const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;
  if(Math.abs(dx)>Math.max(46,Math.abs(dy)*1.6))select(current-Math.sign(dx));
  origin=null;
},{passive:true});

// Atmospheric motes run only while the feature is visible.
const canvas=$('#dust'), ctx=canvas.getContext('2d');
const motes=Array.from({length:84},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
let frame,visible=false,w,h,wind=0,drift=0,last=-100;
stage.onpointermove=e=>{wind=e.clientX/innerWidth-.5};
stage.onpointerleave=()=>{wind=0};
function fit(){
  w=canvas.width=stage.clientWidth;
  h=canvas.height=stage.clientHeight;
}
function float(t){
  frame=requestAnimationFrame(float);
  if(t-last<30)return;
  last=t;
  drift+=(wind-drift)*.048;
  ctx.clearRect(0,0,w,h);
  const colors=getComputedStyle(stage),bright=colors.getPropertyValue('--flare').trim(),light=colors.getPropertyValue('--sparkle').trim();
  ctx.fillStyle=bright;
  ctx.shadowColor=ctx.fillStyle;
  ctx.shadowBlur=5;
  for(const [u,v,z,a] of motes.slice(0,w<700?36:84)){
    const x=w*u+Math.sin(t*.00056+a)*16+drift*z*56;
    const y=h*(1-(v+t*.000036*(.35+z))%1);
    ctx.globalAlpha=(.48+.35*Math.sin(a+t*.002))*Math.sin(Math.PI*y/h);
    ctx.fillStyle=z>.55?bright:light;
    ctx.beginPath();ctx.ellipse(x,y,.55+z*1.8,.45+z*.65,-.77,0,Math.PI*2);ctx.fill();
  }
}
function dustState(){
  cancelAnimationFrame(frame);
  if(!ctx)return;
  if(!still()&&visible&&!document.hidden&&!dialog.open&&!document.body.classList.contains('locked'))frame=requestAnimationFrame(float);
  else ctx.clearRect(0,0,w,h);
}
fit();
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dustState()}).observe(stage);
new MutationObserver(dustState).observe(document.body,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',dustState);

// Gallery
const grid=$('#grid'), filters=$('#filters');
const order=[...projects.slice(1,4),projects[0],...projects.slice(4)];
const action=p=>p.action||'立即试玩';
const external=p=>'href="'+p.url+'" target="_blank" rel="noopener"';
function tile(p){
  const el=document.createElement('div');
  el.className='tile';
  el.dataset.type=p.type;
  el.dataset.art=p.id;
  const tag=p.url?'a':'button';
  const label=action(p)+' · '+p.title;
  el.innerHTML='<button class="card" aria-haspopup="dialog">'+cover(p,true)+
    '<span class="tag">'+icon(icons[p.type])+p.genre+'</span><span class="tilecap"><strong>'+p.title+'</strong>'+icon('arrow')+
    '</span></button><div class="meta"><p>'+p.hook+'</p><'+tag+' class="go" aria-label="'+label+'" title="'+label+'" '+
    (p.url?external(p):'')+'>'+icon(p.type==='游戏'||p.video?'play':'ext')+'</'+tag+'></div>';
  const card=el.querySelector('.card');
  portfolioArt.decorate(card,p.id);
  card.onclick=()=>show(p,false,card);
  if(!p.url)el.querySelector('.go').onclick=()=>show(p,true);
  card.onpointermove=e=>{
    if(still()||e.pointerType!=='mouse')return;
    const r=card.getBoundingClientRect();
    card.style.setProperty('--x',e.clientX-r.left+'px');
    card.style.setProperty('--y',e.clientY-r.top+'px');
  };
  return el;
}
const reveal=new IntersectionObserver(entries=>{
  for(const item of entries)if(item.isIntersecting){
    reveal.unobserve(item.target);arrive(item.target,0,26,Math.min(145,item.boundingClientRect.left/innerWidth*210),610);
  }
},{threshold:.06});
const cards=order.map(tile);
grid.append(...cards);
grid.dataset.all='';
[...cards,$('.profile')].forEach(el=>reveal.observe(el));
function line(){
  const b=filters.querySelector('[aria-pressed=true]');
  const style=filters.firstElementChild.style;
  style.width=b.offsetWidth+'px';
  style.transform='translateX('+b.offsetLeft+'px)';
}
let active='全部';
function filter(type,btn){
  if(active===type)return;
  active=type;
  filters.querySelectorAll('button').forEach(b=>pressed(b,b===btn));
  line();
  const previous=cards.map(c=>c.hidden?null:c.getBoundingClientRect());
  const shown=cards.filter(c=>type==='全部'||c.dataset.type===type);
  grid.toggleAttribute('data-all',type==='全部');
  grid.toggleAttribute('data-pair',shown.length===2);
  cards.forEach(c=>{reveal.unobserve(c);c.hidden=!shown.includes(c)});
  shown.forEach((c,i)=>{
    const before=previous[cards.indexOf(c)], after=c.getBoundingClientRect();
    arrive(c,before?(before.left-after.left)*.24:0,before?Math.min(62,Math.abs(before.top-after.top)*.23):21,i*35,420);
  });
  highlight();
}
['全部',...Object.keys(icons)].forEach((type,i)=>{
  const b=document.createElement('button');
  b.innerHTML=(i?icon(icons[type]):'')+type;
  pressed(b,i===0);
  b.onclick=()=>filter(type,b);
  filters.append(b);
});
const header=$('header'), nav=document.querySelectorAll('nav a');
function highlight(){
  header.classList.toggle('pinned',scrollY>25);
  const about=$('#about').getBoundingClientRect().top<innerHeight*.45||scrollY+innerHeight>=root.scrollHeight-2;
  const index=about?2:$('#works').getBoundingClientRect().top<innerHeight*.4?1:0;
  nav.forEach((a,i)=>{
    a.classList.toggle('current',i===index);
    if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  });
}
addEventListener('resize',()=>{fit();line();highlight()});
addEventListener('scroll',highlight,{passive:true});
line();highlight();

// Deep-linked project reader and inline video
const reset=portfolioArt.reset;
let previousHash='',closing=false;
const screen=$('#screen'),links=$('#links'),inside=$('.inside');
function stopVideo(){
  const v=screen.querySelector('video');
  if(v){v.pause();v.removeAttribute('src');v.load()}
}
function show(p, play=false, source=null){
  if(closing)return;
  if(!dialog.open)previousHash=location.hash.startsWith('#work-')?'':location.hash;
  const target='#work-'+p.id;
  if(location.hash!==target)history.replaceState(null,'',target);
  const switching=dialog.open && dialog.dataset.art!==p.id;
  reset();stopVideo();
  dialog.dataset.art=p.id;
  screen.innerHTML=cover(p);
  portfolioArt.decorate(screen,p.id);
  $('#kind').textContent=p.genre;
  $('#title').textContent=p.title;
  $('#notes').innerHTML='<p>'+p.note+'</p><p>'+p.extra+'</p>';
  links.innerHTML=p.url?'<a class="primary" '+external(p)+'>'+icon(p.type==='游戏'?'play':'ext')+action(p)+'</a>':'';
  if(p.video){
    const b=document.createElement('button');
    if(!p.url)b.className='primary';
    b.innerHTML=icon('film')+(p.movie||p.action);
    links.append(b);
    b.onclick=()=>{
      reset();if(screen.querySelector('video')){show(p);return}
      screen.innerHTML='<video playsinline controls aria-label="'+p.title+'" poster="'+p.src+'" src="'+p.video+'"></video>';
      b.innerHTML=icon('doc')+'返回封面';
      inside.scrollTop=0;
      const v=screen.firstElementChild;
      v.play().catch(()=>{});
      v.focus({preventScroll:true});
    };
    if(play)b.click();
  }
  const next=order[(order.indexOf(p)+1)%order.length];
  $('#following').innerHTML='下一件作品<b>'+next.title+icon('arrow')+'</b>';
  $('#following').onclick=()=>show(next);
  const launch=!dialog.open;
  if(launch){dialog.showModal();dustState()}
  if(!play && (launch||switching))portfolioArt.open(p,source,cover(p,true),switching);
  else if(!play)arrive(screen,0,12);
  inside.scrollTop=0;
  if(!play)$('.close').focus({preventScroll:true});
}
async function dismiss(){
  if(closing||!dialog.open)return;
  closing=true;reset();
  stopVideo();
  if(location.hash.startsWith('#work-'))history.replaceState(null,'',previousHash||location.pathname+location.search);
  if(!still()&&dialog.animate){
    dialog.classList.add('exiting');
    await dialog.animate([{opacity:1},{opacity:0,translate:'0 12px'}],{duration:190}).finished.catch(()=>{});
  }
  dialog.close();delete dialog.dataset.art;dialog.classList.remove('exiting');screen.replaceChildren();
  closing=false;dustState();
}
$('.close').onclick=dismiss;
dialog.oncancel=e=>{e.preventDefault();dismiss()};
dialog.onclick=e=>{if(e.target===dialog)dismiss()};
function resolveLink(){
  const p=projects.find(item=>location.hash==='#work-'+item.id);
  if(p)show(p);else dismiss();
}
addEventListener('hashchange',resolveLink);
resolveLink();

const retry=$('#retry');
const broken=img=>img.complete&&!img.naturalWidth;
function checkImages(){retry.hidden=![...document.images].some(broken)}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)retry.hidden=false},true);
retry.onclick=()=>{
  retry.hidden=true;
  [...document.images].filter(broken).forEach(img=>{img.src=img.getAttribute('src')});
};
checkImages();
})();
