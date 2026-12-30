(() => {
  'use strict';
  const $ = q=>document.querySelector(q);
  const all = q=>Array.from(document.querySelectorAll(q));
  const root = document.documentElement;
  const clock = new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'});
  const updateTime = ()=>{
    const stamp=clock.format(new Date());
    $('.time').textContent=stamp;
    all('.xp-clock').forEach(n=>n.textContent=stamp.toUpperCase().replace(/^0/,''));
  };
  updateTime();
  setInterval(updateTime,15000);
  const rig = $('.rig'), scene = $('.scene'), bio = $('.bio'), index = $('.index'), bar = $('#bar');
  const lineEls=all('.interlude span');
  const lower=all('.intro .social,.scroll-cue');
  const compact = matchMedia('(max-width:880px),(max-aspect-ratio:1/1)');
  const preferStill = matchMedia('(prefers-reduced-motion: reduce)');
  const still = ()=>root.dataset.motion==='off';
  const clamp = x=>Math.min(1,Math.max(0,x));
  const ease = t=>t*t*(3-2*t);
  const mix = (a,b,t)=>a+(b-a)*t;
  const journey=$('.journey'),work=$('#work'),world=$('#world');
  const panel=$('.inspect'),orbitButton=$('.orbit'),turns=all('.turn');
  const wash=$('.wash'),note=$('.desk-note'),openStudy=$('.work-only');
  const links=all('#bar nav[aria-label=Main] a');
  const chapters=links.map(a=>$(a.hash));
  const motion=$('.motion');
  let w=0,h=0,travel=1,y=0,points=[],chosen=-1,draw=null;
  let sx=0,sy=0,x=0,ty=0,orbit=-.76,angle=-.76,inspect=0,inspecting=false,drag=null;
  let scheduled=false,clockTimer=0,prev=0,time=0,position=null;
  let lastLayout='',hasRendered=false;
  const switches=all('.switch'),crt=$('.crt'),figure=$('figure'),dialog=$('#study');
  function fallback(){
    draw=null;
    root.dataset.engine='flat';
    if(inspecting)rotateMode(false);
    for(const n of all('.rig,.crt,.switch'))n.removeAttribute('style');
    lastLayout='';
    request();
  }
  function request(){
    if(!scheduled){scheduled=true;requestAnimationFrame(update)}
  }
  function measure(){
    w=scene.clientWidth; h=scene.clientHeight;
    travel=Math.max(1,work.getBoundingClientRect().top+window.scrollY);
    points=chapters.map(c=>c.getBoundingClientRect().top+window.scrollY);
    request();
  }
  function compatibilityView(p,small){
    const zoom=ease(clamp((p-.3)/.28));
    const width=mix(small?Math.min(w*1.78,h*1.045):Math.min(w*1.005,h*1.99),Math.max(w*3.85,h*5.55),zoom);
    const cx=mix(small?Math.max(w*.39,w*.5-width*.14):w*.611,w*.5,zoom);
    const cy=mix(small?h*.698:h*.482,h*.5,zoom);
    const basis=small?Math.min(w*1.95,h*1.08):w*1.28;
    rig.style.width=basis+'px';
    rig.style.transform='translate3d('+(cx-width*.6053)+'px,'+(cy-width*(941/1672)*.476)+'px,0) scale('+(width/basis)+')';
    rig.style.opacity=1-ease(clamp((p-.49)/.14));
  }
  function update(now){
    scheduled=false;
    clearTimeout(clockTimer);
    const dt=Math.min(.1,(now-prev)/1000);prev=now;
    y=window.scrollY;
    const small=compact.matches,paused=still(),raw=clamp(y/travel);
    if(y>Math.max(6,travel*.045) && inspecting)rotateMode(false);
    // Damp coarse wheel increments without intercepting scrolling or touch.
    // Native offsets still anchor text and deep links to the document.
    const target=paused?Number(raw>.5):raw;
    const immediate=paused || position===null || y>travel+h*.1 || !draw || dialog.open;
    position=immediate?target:mix(position,target,1-Math.exp(-Math.min(dt,.029)*14));
    if(Math.abs(target-position)<.0005)position=target;
    if(position!==target)request();
    const p=position;
    const slope=(a,b)=>ease(clamp((p-a)/(b-a)));
    const easeTo=paused?1:1-Math.exp(-dt*11);
    x=mix(x,sx,easeTo);ty=mix(ty,sy,easeTo);
    angle=mix(angle,orbit,easeTo);
    inspect=Math.min(1-slope(.075,.38),mix(inspect,+inspecting,easeTo));
    if(inspect<.001)inspect=0;
    if(inspect>.999)inspect=1;
    const offstage=y>travel+h || document.hidden || dialog.open || $('#xp').open;
    // During an idle lake or diagram animation, leave the document alone.
    const layout=[w,h,y,p,inspect,paused,inspecting].join('/');
    if(layout!==lastLayout){
      lastLayout=layout;
      layoutScene(paused,raw,p,slope,inspect);
    }
    if(draw && (!offstage || (dialog.open && !hasRendered))){
      if(!paused)time+=dt;
      try{
        draw({p,w,h,small,x,y:ty,orbit:angle,inspect,chosen:Math.max(0,chosen),time,still:paused,on:root.dataset.power==='on'});
        hasRendered=true;
      }catch(e){console.warn('Using the static desk view.',e);fallback()}
      const moving=Math.abs(inspect-Number(inspecting))+Math.abs(angle-orbit)+Math.abs(sx-x)+Math.abs(sy-ty);
      if(!paused && draw && !offstage){
        if(moving>.004)request();
        else if(p>.61 || (root.dataset.wallpaper==='lake' && root.dataset.power==='on'))clockTimer=setTimeout(request,p>.61?34:60);
      }
    }
    if(!draw)compatibilityView(p,small);
  }
  function layoutScene(paused,raw,p,slope,inspect){
    bar.classList.toggle('solid',y>travel+h*.13 || (p>.4 && p<.8));
    const active=points.findLastIndex(n=>n<=y+h*.36);
    links.forEach((a,i)=>{
      if(i===active && $('#contact').getBoundingClientRect().top>h*.31)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    const part=p>.64?'work':'home';
    if(root.dataset.screen!==part)root.dataset.screen=part;
    const outgoing=Math.max(slope(.045,.16),inspect);
    const incoming=1-slope(.76,.946);
    const fadeLower=Math.max(slope(.014,.11),inspect);
    const iconFade=Math.max(slope(.285,.421),inspect);
    for(const el of lower){
      el.style.opacity=1-fadeLower;
      el.style.visibility=fadeLower===1?'hidden':'';
    }
    panel.style.opacity=1-slope(0,.045);
    panel.style.visibility=p>=.045?'hidden':'';
    wash.style.opacity=(1-slope(.29,.5))*(1-.76*inspect);
    rig.inert=iconFade>.85||inspecting;
    crt.style.opacity=1-slope(.285,.421);
    for(const key of switches)key.style.visibility=iconFade>.6?'hidden':'';
    bio.style.transform=paused?'none':'translate3d('+(-outgoing*5)+'vw,'+(raw*travel-outgoing*.11*h)+'px,0)';
    bio.style.opacity=1-outgoing;
    bio.style.pointerEvents=outgoing>.8?'none':'';
    index.style.transform=paused?'none':'translate3d(0,'+((raw-1)*travel+incoming*.12*h)+'px,0)';
    index.style.opacity=1-incoming;
    index.style.pointerEvents=incoming>.8?'none':'';
    note.style.opacity=1-outgoing;
    openStudy.style.opacity=slope(.79,.95);
    openStudy.style.visibility=p<.8?'hidden':'';
    lineEls.forEach((span,k)=>{
      const t1=slope(.143+.019*k,.216+.019*k),t2=slope(.32+.012*k,.393+.012*k);
      span.style.opacity=paused?0:Math.min(t1,1-t2);
      span.style.transform='translateY('+((1-t1-t2)*.6)+'em)';
    });
    figure.style.rotate=!paused&&y>travel?(-8+6*clamp((y-travel)/h))+'deg':'';
  }
  function preference(value){
    const old=travel,oldScroll=window.scrollY;
    root.dataset.motion=value;
    motion.title=still()?'Resume motion':'Pause motion';
    motion.setAttribute('aria-label',motion.title);
    sx=sy=0;
    measure();
    // Keep the same reading position when the optional travel distance changes.
    if(old!==travel){
      position=null;
      const top=oldScroll>=old?oldScroll-old+travel:Math.round(oldScroll/old)*travel;
      window.scrollTo({top,behavior:'instant'});
    }
  }
  function rotateMode(enable){
    inspecting=enable;
    drag=null;
    if(enable){orbit=-.88;angle=orbit;window.scrollTo({top:0,behavior:'instant'})}
    root.dataset.inspect=String(enable);
    orbitButton.setAttribute('aria-pressed',String(enable));
    orbitButton.querySelector('span').textContent=enable?'Done':'Rotate PC';
    turns.forEach(n=>n.hidden=!enable);
    $('.intro').inert=enable;
    request();
  }
  function turn(amount){orbit=Math.max(-1.13,Math.min(1.13,orbit+amount));request()}
  orbitButton.onclick=()=>rotateMode(!inspecting);
  turns.forEach((button,i)=>button.onclick=()=>turn(i?.41:-.41));
  document.addEventListener('keydown',e=>{
    if(!inspecting || $('#xp').open)return;
    if(e.key==='Escape'){rotateMode(false);orbitButton.focus({preventScroll:true})}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-.2:.2)}
  });
  world.addEventListener('pointerdown',e=>{
    if(!inspecting)return;
    e.preventDefault();world.setPointerCapture(e.pointerId);drag=e.clientX;
  });
  world.addEventListener('pointermove',e=>{
    if(drag===null||!world.hasPointerCapture(e.pointerId))return;
    turn((drag-e.clientX)*3/w);drag=e.clientX;
  });
  world.addEventListener('lostpointercapture',()=>drag=null);
  journey.addEventListener('pointermove',event=>{
    if(still()||compact.matches||event.pointerType!=='mouse'||inspecting)return;
    sx=event.clientX/w*2-1;sy=event.clientY/h*2-1;request();
  },{passive:true});
  journey.addEventListener('pointerleave',()=>{sx=sy=0;request()});
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  document.addEventListener('visibilitychange',request);
  document.fonts.ready.then(measure);
  try{draw=window.createDesk?.(world,fallback,request)}catch(e){console.warn('3D unavailable.',e)}
  root.dataset.engine=draw?'webgl':'flat';
  measure();
  preference(root.dataset.motion);
  motion.onclick=()=>preference(still()?'on':'off');
  preferStill.addEventListener('change',()=>preference(preferStill.matches?'off':'on'));
  const weather=document.createDocumentFragment();
  for(let i=0;i<32;i++){
    const drop=document.createElement('i');
    drop.style.cssText='left:'+((i*31.3)%100)+'%;animation-delay:-'+i*.79+'s;animation-duration:'+(4+i%6*.66)+'s';
    weather.append(drop);
  }
  $('.rain').append(weather);
  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting){e.target.classList.add('appear');reveal.unobserve(e.target)}
    },{threshold:.12});
    all('.chapter>div,.topics').forEach(n=>reveal.observe(n));
  }

  function power(){
    const on=root.dataset.power==='off';
    root.dataset.power=on?'on':'off';
    $('.display').inert=!on;
    request();
    all('.switch').forEach((key,i)=>{
      key.title='Turn '+(i?'computer':'screen')+(on?' off':' on');
      key.setAttribute('aria-label',key.title);
    });
  }
  all('.switch,.wake').forEach(button=>button.onclick=power);
  window.setupDesktop({request,power});
  const menu=$('#nav'), menuButton=$('.hamb');
  function toggleMenu(show){
    menu.hidden=!show;
    menuButton.setAttribute('aria-expanded',String(show));
    menuButton.setAttribute('aria-label',show?'Close menu':'Menu');
    menuButton.querySelector('use').setAttribute('href',show?'#xmark':'#navlines');
  }
  menuButton.onclick=()=>toggleMenu(menu.hidden);
  document.addEventListener('click',event=>{
    if(!menuButton.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!menu.hidden){toggleMenu(false);menuButton.focus()}
  });
  compact.addEventListener('change',()=>toggleMenu(false));
  all('#nav a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
  $('#bar').addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))toggleMenu(false)});
  const items=all('.study-link');
  let releaseDemo=()=>{};
  function preview(i){
    if(i===chosen)return;
    const item=studies[i];
    chosen=i;request();
    items.forEach((link,j)=>link.classList.toggle('active',i===j));
    const poster=$('.poster');
    poster.style.setProperty('--tint',item.tint);
    poster.innerHTML='<small>0'+(i+1)+' / '+item.label+'</small><b>'+item.title+'</b>'+illustration(i)+'<span>Open case study <svg aria-hidden="true"><use href="#diag"/></svg></span>';
    $('.work-only').setAttribute('aria-label','Open '+item.title+' case study');
  }
  items.forEach((link,i)=>{
    link.addEventListener('pointerenter',()=>{if(!dialog.open)preview(i)});
    link.addEventListener('focus',()=>{
      if(dialog.open)return;
      if(link.matches(':focus-visible') && window.scrollY<travel*.86) {
        position=null;
        document.getElementById('work').scrollIntoView({behavior:'instant'});
      }
      preview(i);
    });
  });
  preview(0);
  // Move a pre-rendered article into the reader. Without scripting it stays in
  // the document and has exactly the same fragment URL, evidence and diagrams.
  const shelf=$('#case-shelf'),reader=$('#case-reader');
  const articles=studies.map(s=>document.getElementById(s.id));
  let source=null;
  const homeTitle=document.title;
  function unmountArticle(){
    releaseDemo();releaseDemo=()=>{};
    if(reader.firstElementChild)shelf.append(reader.firstElementChild);
  }
  function renderCase(i){
    const item=studies[i],article=articles[i];
    preview(i);
    unmountArticle();
    reader.append(article);
    dialog.setAttribute('aria-labelledby',item.id+'-title');
    dialog.style.setProperty('--accent',item.tint);
    document.title=item.title+' · Tamajit Modak';
    $('#case-count').textContent='0'+(i+1)+' / 04';
    releaseDemo=window.mountDemo(article.querySelector('.case-demo'),i)||(()=>{});
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    $('.close').focus({preventScroll:true});
  }
  function openCase(i,replace=false){
    if(!dialog.open)source=document.activeElement;
    const inside=!replace||Boolean(history.state?.inside);
    try{history[replace?'replaceState':'pushState']({inside},'','#'+studies[i].id)}catch{}
    renderCase(i);
  }
  function leaveCase(){
    if(history.state?.inside)history.back();
    else{
      source=null;
      dialog.close();
      try{history.replaceState(null,'','#work')}catch{}
      visit('#work',true);
    }
  }
  all('[data-jump]').forEach(button=>button.onclick=()=>{
    const block=reader.querySelector(button.dataset.jump);
    block.tabIndex=-1;
    block.focus({preventScroll:true});
    if(button.dataset.jump==='.case-heading')dialog.scrollTo({top:0,behavior:still()?'instant':'smooth'});
    else block.scrollIntoView({block:'start',behavior:still()?'instant':'smooth'});
  });
  $('.work-only').onclick=()=>openCase(chosen);
  $('.next-case').onclick=()=>openCase((chosen+1)%4,true);
  $('.back-case').onclick=()=>openCase((chosen+3)%4,true);
  $('.close').onclick=leaveCase;
  dialog.oncancel=e=>{e.preventDefault();leaveCase()};
  dialog.onclick=e=>{if(e.target===dialog && e.clientX<dialog.getBoundingClientRect().left)leaveCase()};
  dialog.onclose=()=>{
    if(dialog.open)return;
    unmountArticle();
    document.title=homeTitle;
    if(source && document.contains(source))source.focus({preventScroll:true});
    source=null;
    measure();
  };
  const isLab=hash=>/^#lab(?:-(?:terminal|architecture|deploy|contribution))?$/.test(hash);
  function visit(hash,instant=false,focus=true,project){
    if(isLab(hash))window.selectLab(hash,project);
    if(hash==='#devops' && project)window.selectTrace(project);
    const target=hash.startsWith('#lab-')?$('.lab-switcher'):document.getElementById(hash.slice(1));
    if(!target)return;
    if(focus){
      const link=hash.startsWith('#lab-')?document.getElementById(hash.slice(1)):target;
      if(!link.matches('a,button'))link.tabIndex=-1;
      link.focus({preventScroll:true});
    }
    const closeToTarget=Math.abs(target.getBoundingClientRect().top)<2*window.innerHeight;
    target.scrollIntoView({behavior:still()||instant||!closeToTarget?'instant':'smooth'});
  }
  function syncHistory(){
    const hash=location.hash==='#nexus'?'#nexux':location.hash;
    if(hash!==location.hash)try{history.replaceState(history.state,'',hash)}catch{}
    const i=studies.findIndex(item=>'#'+item.id===hash);
    if(i>=0){
      if(!dialog.open && !history.state?.inside)work.scrollIntoView({behavior:'instant'});
      renderCase(i);
    }else{
      if(dialog.open)dialog.close();
      if(isLab(hash))window.selectLab(hash,history.state?.project);
    }
  }
  window.addEventListener('popstate',syncHistory);
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a || event.defaultPrevented || event.metaKey||event.altKey||event.shiftKey||event.ctrlKey)return;
    const hash=a.hash;
    if(!document.getElementById(hash.slice(1)))return;
    event.preventDefault();
    const i=studies.findIndex(item=>'#'+item.id===hash);
    if(a.closest('#xp'))$('#xp').close();
    if(i>=0){openCase(i);return}
    const project=a.closest('.case-article')?.id;
    if(dialog.open){source=null;dialog.close()}
    if(inspecting)rotateMode(false);
    try{if(location.hash!==hash)history.pushState({project},'',hash)}catch{}
    visit(hash,false,true,project);
  });
  if('ResizeObserver' in window)new ResizeObserver(measure).observe($('main'));
  window.addEventListener('labresize',measure);
  syncHistory();
  // A lazily mounted instrument can change the position of later chapters.
  if(location.hash && !dialog.open){
    const first=location.hash;
    window.addEventListener('load',()=>{
      if(first===location.hash && !dialog.open)visit(first,true,false);
    },{once:true});
  }

  bio.addEventListener('focusin',event=>{
    if(event.target.matches(':focus-visible') && window.scrollY>h*.18){position=null;window.scrollTo({top:0,behavior:'instant'})}
  });
  const tracks=all('.circuit path');
  all('.topics a').forEach((link,i)=>{
    for(const e of ['focus','pointerenter'])link.addEventListener(e,()=>tracks[i].classList.add('heat'));
    for(const e of ['blur','pointerleave'])link.addEventListener(e,()=>tracks[i].classList.remove('heat'));
  });
  let timeout=0;
  $('.copy').onclick=async ()=>{
    const label=$('.copy span');
    try{await navigator.clipboard.writeText($('.email a').textContent);label.textContent='Copied'}
    catch{
      const range=document.createRange();
      range.selectNodeContents($('.email a'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      label.textContent='Selected for copying';
    }
    clearTimeout(timeout);
    timeout=setTimeout(()=>{label.textContent=''},2200);
  };
})();
