(() => {
  const root = document.documentElement;
  const preference = 'flf-appearance-v2';
  const names = {dawn:'晨曦', jade:'翡翠', dusk:'暮霞', night:'星夜'};
  let follow=false, timer, button, ready=false, manual='jade', unify=false;
  const $=sel=>document.querySelector(sel);
  function read(){
    try{
      const data=JSON.parse(localStorage.getItem(preference)||'{}');
      follow=data?.follow===true;
      unify=data?.unify===true;
      manual=Object.hasOwn(names,data?.manual)?data.manual:'jade';
    }catch{}
  }
  function save(){
    try{localStorage.setItem(preference,JSON.stringify({manual,follow,unify}))}catch{}
    sync(true);
  }
  read();
  function period(hour) {
    if (hour < 5 || hour >= 20) return 'night';
    if (hour < 9) return 'dawn';
    if (hour < 17) return 'jade';
    return 'dusk';
  }
  function render() {
    const key = follow ? period(new Date().getHours()) : manual;
    root.dataset.tone = key;
    root.toggleAttribute('data-unify',unify);
    const icon = document.querySelector('link[rel="icon"]');
    const file = key === 'jade' ? 'tiny.svg' : key+'-tiny.svg';
    if (icon && icon.getAttribute('href') !== file) icon.href = file;
    if (!ready) return;
    const logo = key === 'jade' ? 'bolt.svg' : key+'.svg';
    document.querySelectorAll('[data-logo]').forEach(el=>{
      if (el.getAttribute('src')!==logo) el.src=logo;
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (!button) return;
    $('#automatic').setAttribute('aria-checked',String(follow));
    $('#unify').setAttribute('aria-checked',String(unify));
    $('#themes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===key)));
    const text = follow ? '当前为'+names[key]+'。关闭自动切换后恢复翡翠。' : '已固定为'+names[key]+'。选择上方色卡可直接换主题。';
    $('#notice-mode').textContent=text;
    $('#explain').textContent=unify?'卡片、特效和详情窗使用网站主题色。':'每件作品使用自己的颜色和特效。';
    button.title = '主题与配色 · '+names[key];
    const status = document.getElementById('tone-status');
    if (status.textContent !== text) status.textContent = text;
  }
  function sync(animate=false) {
    clearTimeout(timer);
    if (follow) timer = setTimeout(()=>sync(true), 60050 - (Date.now()%60000));
    const changed = root.dataset.tone !== (follow ? period(new Date().getHours()) : manual);
    if (changed && animate && document.startViewTransition && !document.hidden &&
        !root.classList.contains('still') && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        !document.querySelector('dialog[open],body.locked')) {
      document.startViewTransition(render);
    } else render();
  }
  render();
  document.addEventListener('DOMContentLoaded',()=>{
    ready=true;
    button=$('#appearance');
    if(button){
      const menu=$('#options');
      const toggle=open=>{
        menu.hidden=!open;
        button.setAttribute('aria-expanded',String(open));
      };
      button.onclick=()=>toggle(menu.hidden);
      $('#done').onclick=()=>{toggle(false);button.focus()};
      for(const [key,label] of Object.entries(names)){
        const b=document.createElement('button');
        b.dataset.key=key;
        b.innerHTML='<img alt="" src="'+(key==='jade'?'bolt':key)+'.svg"><span>'+label+'</span>';
        b.onclick=()=>{manual=key;follow=false;save()};
        $('#themes').append(b);
      }
      $('#automatic').onclick=()=>{follow=!follow;if(!follow)manual='jade';save()};
      $('#unify').onclick=()=>{unify=!unify;save()};
      for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
        if(!menu.hidden&&!e.target.closest('.settings'))toggle(false);
      });
      document.addEventListener('keydown',e=>{
        if(menu.hidden)return;
        if(e.key==='Escape')$('#done').click();
        if(e.key.startsWith('Arrow'))e.stopImmediatePropagation();
      },true);
    }
    sync();
  });
  addEventListener('pageshow',()=>sync());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  addEventListener('storage',e=>{
    if(e.key===preference || e.key===null){read(); sync()}
  });
})();
