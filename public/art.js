const portfolioArt = (() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const modal=$('dialog'), curtain=$('.curtain'), sparks=$('.shards');
  const still=()=>document.documentElement.classList.contains('still');
  const ease='cubic-bezier(.2,.76,.24,1)';
  let animations=[],epoch=0;
  const marks={
    dream:'<path fill="currentColor" stroke="none" d="M16 16Q-3 -6 3 12Q3 17 10 18Q2 28 12 25L16 18Q20 28 26 26Q31 24 23 18Q34 14 29 3Q20 6 16 16Z"/>',
    jinyi:'<path d="M16 1v4m-6 0h12M11 24h10m-5 0v7M14 26v4m4-4v4"/><rect x="6" y="6" width="20" height="17" rx="7" fill="currentColor" fill-opacity=".4"/><ellipse cx="16" cy="14" rx="4" ry="8"/>',
    ink:'<path d="M1 9Q10 8 16 16Q21 6 31 6Q22 9 16 21Q11 13 1 9" fill="currentColor"/>',
    lobster:'<path d="M10 19a6 6 0 1 1 12 0v3H10Z"/><path d="M10 16Q4 12 5 7Q8 6 10 10M22 16Q28 12 27 7Q24 6 22 10"/><path d="M13 10 11 5M19 10 21 5"/><path d="M16 14 14 18h4l-2 4"/>',
    kernel:'<path d="M3 16h8m10 0h8M16 3v8m0 10v8"/><path d="m16 6 9 5v10l-9 5-9-5V11Z"/>',
    holo:'<path d="M4 16Q12 5 23 14L30 9V23L23 18Q12 27 4 16Z"/><circle cx="11" cy="15" r="1"/><circle cx="5" cy="6" r="2"/>',
    water:'<path d="M16 2C9 13 5 15 6 21a10 10 0 0 0 20 0C27 15 23 13 16 2Z M10 21q0 4 4 5"/>',
    notice:'<rect x="3" y="6" width="26" height="20" rx="4"/><path d="m4 8 12 10L28 8"/>',
    proxima:'<circle cx="16" cy="16" r="9"/><ellipse cx="16" cy="16" rx="16" ry="4" transform="rotate(-26 16 16)"/>',
    geo:'<path d="M16 30Q5 18 5 13a11 11 0 1 1 22 0Q27 18 16 30Z"/><circle cx="16" cy="13" r="4"/>'
  };
  const sign=id=>'<svg viewBox="0 0 32 32" aria-hidden="true">'+marks[id]+'</svg>';
  const array=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const listen=new IntersectionObserver(list=>{
    for(const e of list)e.target.classList.toggle('live',e.isIntersecting);
  });
  function decorate(parent,id){
    const layer=document.createElement('span');
    layer.className='ambience';
    layer.setAttribute('aria-hidden','true');
    layer.innerHTML=array(5,i=>'<i style="--i:'+i+';left:'+([69,38,84,58,14][i])+'%;top:'+([30,48,17,56,39][i])+'%;--size:'+([20,13,11,15,10][i])+'px">'+sign(id)+'</i>');
    if(id==='geo')layer.innerHTML+='<svg class="route" viewBox="0 0 400 230" preserveAspectRatio="none"><path d="M40 170 115 105 188 135 230 95 268 112"/></svg>';
    parent.append(layer);
    if(parent.id==='screen'){
      $('.motif').innerHTML=sign(id);
      layer.classList.add('live');
    }else{
      listen.observe(layer);
      const tile=parent.closest('.tile');
      const tint=()=>{
        const c=getComputedStyle(tile);
        $('.wings').style.setProperty('--glow',c.getPropertyValue('--flare'));
        $('.wings').style.setProperty('--trail',c.getPropertyValue('--sparkle'));
      };
      tile.onpointerenter=tint;
      tile.onfocusin=tint;
      tile.onpointerleave=tile.onfocusout=()=>$('.wings').removeAttribute('style');
    }
  }
  function run(node,keys,duration,delay=0,easing=ease){
    const anim=node.animate(keys,{duration,delay,easing,fill:'both'});
    animations.push(anim);
    return anim;
  }
  function reset(){
    epoch++;
    animations.forEach(a=>a.cancel());
    animations=[];
    curtain.hidden=true;
    sparks.replaceChildren();
    curtain.replaceChildren();
    modal.classList.remove('opening');
  }
  function part(tag,css,inside='',parent=sparks){
    const el=document.createElement('span');
    el.className=tag;el.style.cssText=css;el.innerHTML=inside;parent.append(el);
    return el;
  }
  function fly(id,n){
    for(let i=0;i<n;i++){
      const theta=i*2.4, r=.18+.49*((i*13)%23)/23;
      const x=Math.cos(theta)*modal.clientWidth*r, y=Math.sin(theta)*modal.clientHeight*r;
      const el=part('burst '+id,'--s:'+(11+i%5*5)+'px;--rot:'+i*47+'deg',sign(id));
      run(el,[{transform:'scale(0)',opacity:0},
        {transform:'translate('+x*.47+'px,'+y*.47+'px) rotate('+i*32+'deg)',opacity:1,offset:.39},
        {transform:'translate('+x+'px,'+y+'px) rotate('+i*54+'deg) scale(.45)',opacity:0}],670,88+(i%6)*30);
    }
  }
  function ring(delay,wide=false){
    const ripple=part('ripple','');
    run(ripple,[{transform:'scale(.02)',opacity:1},{transform:'scale('+(wide?1.85:1.25)+')',opacity:0}],680,delay);
  }
  function open(project,source,cover,switching){
    if(still()||!modal.animate)return;
    const id=project.id,token=epoch;
    const box=modal.getBoundingClientRect(),origin=source?.getBoundingClientRect();
    const dx=origin?origin.left+origin.width/2-box.left-box.width/2:0;
    const dy=origin?origin.top+origin.height/2-box.top-box.height/2:0;
    const k=origin&&origin.width>220?Math.min(.9,origin.width/box.width):.78;
    modal.classList.add('opening');
    if(!switching)run(modal,[{transform:'translate('+dx+'px,'+dy+'px) scale('+k+')'},{transform:'none'}],510);
    curtain.hidden=false;
    const panel=clip=>part('fragment','clip-path:'+clip,cover,curtain);
    const clip=(from,delay=0)=>run(modal,[{clipPath:from[0]},{clipPath:from[1]}],675,delay);
    switch(id){
      case 'kernel':{
        const cut='61% 0%,43% 45%,56% 42%,34% 100%';
        const parts=[panel('polygon(0 0,'+cut+',0 100%)'),panel('polygon(100% 0,'+cut+',100% 100%)')];
        const bolt=part('strike','', '<svg class="edge" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M61 0 43 45 56 42 34 100" stroke="currentColor" stroke-width=".7" pathLength="1"/></svg>');
        run(bolt.firstChild.firstChild,[{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],215,60,'ease-in');
        run(bolt,[{opacity:1},{opacity:0}],170,310);
        parts.forEach((el,i)=>run(el,[{transform:'none'},{transform:'translateX('+(i?77:-77)+'%) rotate('+(i?12:-12)+'deg)'}],500,290));
        fly(id,18);break;
      }
      case 'dream':{
        // Fracture along a fan of irregular triangular facets sharing a centre.
        const points=[[0,0],[26,0],[66,0],[100,0],[100,30],[100,62],[100,100],[77,100],[38,100],[0,100],[0,73],[0,36]];
        points.forEach(([x,y],i)=>{
          const [u,v]=points[(i+1)%points.length];
          const facet=panel('polygon(48% 43%,'+x+'% '+y+'%,'+u+'% '+v+'%)');
          run(facet,[{transform:'none',opacity:1},{opacity:.89,offset:.32},
            {transform:'translate('+(x+u-96)*.68+'%,'+(y+v-86)*.68+'%) rotate('+(i%2?24:-26)+'deg) scale(.7)',opacity:0}],605,100+(i%4)*46);
        });
        ring(115);fly(id,19);break;
      }
      case 'jinyi':{
        clip(['inset(0 49% 0 49%)','inset(0 0% 0 0%)']);
        for(const dir of [-1,1]){
          const rod=part('scroll-rod','');
          run(rod,[{left:'50%'},{left:dir>0?'102%':'-2%'}],675);
        }
        for(let i=0;i<8;i++){
          const lantern=part('lantern','left:'+(7+12*i)+'%;--s:'+(22+9*(i%3))+'px',sign(id));
          run(lantern,[{transform:'translateY(55vh)',opacity:0},{opacity:1,offset:.38},{transform:'translateY(-42vh)',opacity:0}],740,104+i%3*48);
        }
        break;
      }
      case 'ink':{
        const strokes=9;
        for(let i=0;i<strokes;i++){
          const y=100*i/strokes,dir=i%2?1:-1;
          const stroke=panel('polygon(0 '+(y-3)+'%,100% '+y+'%,100% '+(y+15)+'%,0 '+(y+12)+'%)');
          run(stroke,[{transform:'none'},{transform:'translateX('+dir*108+'%)'}],420,55+i*55);
        }
        for(let i=0;i<7;i++){
          const bird=part('crane','top:'+(14+i*6)+'%;--s:'+(14+i*2)+'px',sign(id));
          run(bird,[{transform:'translateX(-180px)'},{transform:'translate(800px,-100px)'}],780,i*30);
        }
        break;
      }
      case 'lobster':
      case 'holo':
      case 'water':
        clip(['circle(1% at 50% 44%)','circle(88% at 50% 44%)']);
        [0,115,230].forEach(d=>ring(d,true));fly(id,12);break;
      case 'notice':{
        clip(['inset(40% 13% 40% 13% round 22px)','inset(0% 0% 0% 0% round 18px)']);
        for(let i=0;i<3;i++){
          const sheet=part('sheet','',sign(id)+'<b></b><b></b><b></b>');
          run(sheet,[{transform:'perspective(800px) rotateX(0deg) rotate('+(i-1)*6+'deg)'},
            {transform:'perspective(800px) rotateX(-115deg) translateY(-80%)',opacity:0}],510,100+i*94);
        }
        break;
      }
      case 'proxima':{
        run(modal,[{clipPath:'ellipse(4% 2% at center)'},{clipPath:'ellipse(85% 80% at center)'}],650);
        for(let i=0;i<64;i++){
          const star=part('jet','width:'+(20+i%9*13)+'px');
          run(star,[{transform:'rotate('+i*137+'deg) translateX(0px) scaleX(.05)',opacity:0},{opacity:1,offset:.27},
            {transform:'rotate('+i*137+'deg) translateX(560px) scaleX(1.8)',opacity:0}],565,60+(i%11)*21,'ease-in');
        }
        ring(65);break;
      }
      case 'geo':{
        for(let i=0;i<6;i++){
          const fold=panel('inset(0 '+(5-i)*100/6+'% 0 '+i*100/6+'%)');
          fold.style.transformOrigin=(i+(i%2))*100/6+'% center';
          run(fold,[{transform:'perspective(950px) rotateY(0deg)'},{transform:'perspective(950px) rotateY('+(i%2?-90:90)+'deg)'}],455,i*55);
        }
        const line=part('travel','','<svg class="edge" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-3 65 18 42 37 53 58 20 78 37 104 14" pathLength="1" stroke="currentColor" stroke-width=".6"/></svg>');
        run(line.querySelector('path'),[{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],640);
        run(line,[{opacity:1},{opacity:0}],195,630);
        break;
      }
    }
    const art=$('#screen .image');
    if(art)run(art,[{transform:'scale('+(id==='proxima'?1.7:1.14)+')'},{transform:'none'}],830,75);
    [...$('article').children].forEach((el,i)=>run(el,[{transform:'translateY(15px)',opacity:0},{transform:'none',opacity:1}],400,195+48*i));
    run($('article'),[{opacity:1},{opacity:1}],1020).finished.then(()=>{if(epoch===token)reset()}).catch(()=>{});
  }
  return {open,reset,decorate};
})();
