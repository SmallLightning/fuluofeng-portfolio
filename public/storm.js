
(()=>{
const box=document.getElementById('storm'),c=box.querySelector('canvas'),g=c.getContext('2d'),skip=box.querySelector('button'),meter=box.querySelector('.track i'),status=box.querySelector('#loadstate'),pct=box.querySelector('#pct');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),key='flf-windlight';
let still=reduced.matches;
try{const saved=localStorage.getItem('flf-cycle-motion');if(saved)still=saved==='off'}catch{}
const root=document.documentElement;
root.classList.toggle('still',still);
document.addEventListener('DOMContentLoaded',()=>{
 if(!box.hidden&&!closing)lockPage();
});
function lockPage(){
 for(let el of document.querySelectorAll('body>header,body>main,body>footer')){el.inert=true;el.dataset.cover=''}
}
let frame,closing,endTimer,failTimer,restore,epoch=0;
function dismiss(){
 if(box.hidden||closing)return;
 closing=true;cancelAnimationFrame(frame);clearTimeout(endTimer);clearTimeout(failTimer);
 box.classList.add('leaving');document.body.classList.remove('locked');
 document.querySelectorAll('[data-cover]').forEach(x=>{x.inert=false;x.removeAttribute('data-cover')});
 if(restore)restore.focus({preventScroll:true});
 setTimeout(()=>{box.hidden=true;box.classList.remove('leaving');closing=false},420)
}
skip.onclick=dismiss;
document.addEventListener('keydown',e=>{if(box.hidden||closing)return;if(e.key==='Escape')dismiss();if(e.key==='Tab'){e.preventDefault();skip.focus()}});
const tau=Math.PI*2;
const stars=Array.from({length:450},()=>[Math.random()*tau,Math.random(),Math.random(),Math.random()]);
function draw(t){
 let w=innerWidth,h=innerHeight,d=Math.min(1.5,devicePixelRatio);
 if(c.width!==Math.floor(w*d)||c.height!==Math.floor(h*d)){c.width=w*d;c.height=h*d}
 g.setTransform(d,0,0,d,w*d/2,h*d*.413);
 g.clearRect(-w,-h,w*2,h*2);
 const r=Math.min(202,w*.325,h*.212),tint=getComputedStyle(root).getPropertyValue('--gold').trim(),ice=getComputedStyle(root).getPropertyValue('--stream').trim();
 g.globalCompositeOperation='source-over';
 const polar=(a,l)=>[Math.cos(a)*l,Math.sin(a)*l];
 function arc(rad,a,b,col,width,alpha){
 g.beginPath();g.arc(0,0,rad,a,b);g.strokeStyle=col;g.lineWidth=width;g.globalAlpha=alpha;g.stroke()
 }
 function line(points,col,width,alpha){
 g.beginPath();for(let p of points)g.lineTo(...p);g.strokeStyle=col;g.globalAlpha=alpha;g.lineWidth=width;g.stroke()
 }
 for(let [a,b,v,k] of stars){
 let dist=r*(.34+((b+t*(.01+.04*k))%1)**1.7*5);
 let p=polar(a,dist),l=k>.94?5+v*14:1.3;
 line([p,polar(a,dist+l)],v>.55?tint:ice,.55+k,.16+.56*v*v)
 }
 g.save();g.scale(.84+.16*Math.min(1,t*2.2),.84+.16*Math.min(1,t*2.2));
 for(let j=0;j<28;j++){
 let points=[];
 for(let i=0;i<=240;i++){
 const a=tau*i/240;
 const l=r*(.83+.10*Math.sin(5*a+t+j*.052)+.055*Math.cos(9*a-t*2+j*.14));
 points.push(polar(a,l))
 }
 line(points,j<14?ice:tint,.6,.105)
 }
 for(let j=0;j<4;j++){
 let a=t*(j%2?-.32:.25)+j*.6,rad=r*[.60,.66,1.03,1.15][j];
 arc(rad,0,tau,j%2?tint:ice,.6,.35)
 for(let i=0;i<6;i++){
 let b=a+i*tau/6;
 arc(rad,b,b+.33,j%2?ice:tint,1.45,.68);
 let [x,y]=polar(b,rad);
 g.fillStyle=j%2?ice:tint;g.fillRect(x-1.5,y-1.5,3,3)
 }}
 for(let i=0;i<120;i++){
 const a=tau*i/120+t*.09;
 line([polar(a,r*1.07),polar(a,r*(i%5?1.08:1.12))],tint,.85,i%5?.3:.82)
 }
 g.restore();
 for(let j=0;j<4;j++){
 const sign=j%2?1:-1,amp=j<2?1:-1;
 let points=[];
 for(let i=0;i<=76;i++){
 let x=i/76;
 let y=amp*r*(.27*Math.sin(x*6+t)+.13*Math.sin(x*17-t*1.3)+.12*Math.sin(x*42+j*5+t*5)+.052*Math.sin(i*58.1+Math.floor(t*9)+j));
 points.push([sign*(r*.38+x*w*.53),y*(.48+x)])
 }
 const color=j<2?ice:tint;
 for(let width of [15,6,2,.7])line(points,color,width,(width===15?.024:width===6?.055:width===2?.22:.68)*(.7+.28*Math.sin(t*5+j)))
 }
 const light=g.createLinearGradient(-w/2,0,w/2,0);
 [0,.35,.5,.65,1].forEach((a,i)=>light.addColorStop(a,['#00efff00',ice+'77','#fffdea',tint+'88','#ffbb6600'][i]));
 g.globalAlpha=.72;g.fillStyle=light;g.fillRect(-w/2,0,w,1);
}
function start(manual){
 if(!box.hidden)return;
 let id=++epoch;restore=manual?document.getElementById('replay'):null;
 box.hidden=false;document.body.classList.add('locked');lockPage();
 let t0=performance.now(),finished=0,errors=0;
 status.textContent='正在载入封面';pct.textContent='0%';meter.style.width='0%';
 function tick(now){draw((now-t0)/1000);if(!root.classList.contains('still'))frame=requestAnimationFrame(tick)}
 if(g) tick(t0);
 failTimer=setTimeout(()=>{status.textContent='网络较慢，先进入作品集';endTimer=setTimeout(dismiss,700)},3400);
 for(let src of ['sky','core','moon','night']){
 const img=new Image();
 img.onload=img.onerror=()=>{
 if(id!==epoch||box.hidden||closing)return;
 if(!img.naturalWidth)errors++;
 let amount=++finished*25;
 meter.style.width=pct.textContent=amount+'%';
 if(finished===4){
 clearTimeout(failTimer);clearTimeout(endTimer);
 status.textContent=errors?'部分图片未载入':'封面就绪';
 endTimer=setTimeout(dismiss,Math.max(180,(manual?3200:1450)-(performance.now()-t0)))
 }};
 img.fetchPriority=src==='sky'?'high':'low';img.src='media/'+src+'.webp'
 }
}
document.addEventListener('DOMContentLoaded',()=>document.getElementById('replay').onclick=()=>start(true));
})();
