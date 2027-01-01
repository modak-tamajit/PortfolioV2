(() => {
  'use strict';
  const $ = q=>document.querySelector(q);
  const all = q=>Array.from(document.querySelectorAll(q));
  const root = document.documentElement;
  const loc=$('.location'),timeEl=$('.time');
  const clock = new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:loc?.dataset.timezone||'Asia/Kolkata'});
  const updateTime = ()=>{
    const stamp=clock.format(new Date());
    if(timeEl)timeEl.textContent=stamp;
    all('.xp-clock').forEach(n=>n.textContent=stamp.toUpperCase().replace(/^0/,''));
  };
  updateTime();
  setInterval(()=>{if(!document.hidden)updateTime()},30000);
  const rig = $('.rig'), scene = $('.scene'), bio = $('.bio'), index = $('.index'), bar = $('#bar');
  const lineEls=all('.interlude span');
  const lower=all('.intro .social,.scroll-cue');
  const compact = matchMedia('(max-width:539px),(max-aspect-ratio:1/1),(max-width:880px) and (min-height:621px),(max-width:880px) and (max-aspect-ratio:6/5)');
  const preferStill = matchMedia('(prefers-reduced-motion: reduce)');
  const still = ()=>root.dataset.motion==='off';
  const clamp = x=>Math.min(1,Math.max(0,x));
  const ease = t=>t*t*(3-2*t);
  const mix = (a,b,t)=>a+(b-a)*t;
  const journey=$('.journey'),work=$('#work'),world=$('#world');
  const panel=$('.inspect'),orbitButton=$('.orbit'),turns=all('.turn');
  const wash=$('.wash'),note=$('.desk-note'),openStudy=$('.work-only');
  const links=all('#bar a[href^="#"]');
  const chapters=['#home','#work','#archive','#devops','#lab','#about','#journal','#community','#contact'].map(id=>$(id)).filter(Boolean);
  const paperIndex=chapters.indexOf($('#about'));
  const choice=$('.desk-mode');
  // Stay in the illustrated room on a constrained connection or device.
  let simple=!!(navigator.connection?.saveData || navigator.hardwareConcurrency<=2 || navigator.deviceMemory<=2);
  let cachedDesk=null,loading=false,unsupported=false,queued=false;
  const syncChoice=()=>{
    if(!choice)return;
    choice.setAttribute('aria-pressed',String(simple||unsupported));
    choice.disabled=unsupported;
    choice.querySelector('span').textContent=unsupported?'3D unavailable':simple?'On':'Off';
  };
  const motion=$('.motion');
  let w=0,h=0,travel=1,y=0,points=[],chosen=-1,draw=null;
  let sx=0,sy=0,x=0,ty=0,orbit=-.76,angle=-.76,inspect=0,inspecting=false,drag=null;
  let scheduled=false,clockTimer=0,prev=0,time=0,position=null;
  let lastLayout='',hasRendered=false;
  const switches=all('.switch'),crt=$('.crt'),figure=$('.paper figure'),dialog=$('#study');
  function fallback(lost=true){
    if(lost){unsupported=true;cachedDesk=null}
    syncChoice();
    draw=null;
    root.dataset.engine='flat';
    if(inspecting)rotateMode(false);
    for(const n of all('.rig,.crt,.switch,.walkman-hit'))n.removeAttribute('style');
    lastLayout='';
    request();
  }
  async function enableDesk(){
    if(unsupported || simple || draw || !nearDesk())return;
    try{
      if(!cachedDesk){
        loading=true;
        const model=await window.createDesk(world,()=>fallback(),request);
        if(unsupported)return;
        cachedDesk=model;
      }
      if(simple || !nearDesk())return;
      if(!cachedDesk)return fallback();
      draw=cachedDesk;
      root.dataset.engine='webgl';
      rig.removeAttribute('style');
      lastLayout='';
      request();
    }catch{fallback()}
    finally{loading=false}
  }
  const music=$('#music');
  window.setupMusic(request);
  const nearDesk=()=>!music.open && !document.hidden && !dialog.open && !$('#xp').open && window.scrollY<travel+h;
  function prepareDesk(){
    if(queued || simple || unsupported || draw || loading || !nearDesk())return;
    queued=true;
    const start=()=>{
      queued=false;
      if(simple || !nearDesk())return;
      if(window.createDesk)return enableDesk();
      loading=true;
      const source=$('#scene-source').content.querySelector('script');
      const script=document.createElement('script');
      function finish(){
        script.remove();loading=false;
        if(window.createDesk)enableDesk();
        else fallback();
      }
      if(source.hasAttribute('src')){
        script.onload=script.onerror=finish;
        script.src=source.getAttribute('src');
        document.head.append(script);
      }else{
        script.textContent=source.textContent;
        document.head.append(script);
        finish();
      }
    };
    if(window.requestIdleCallback)window.requestIdleCallback(start,{timeout:650});
    else requestAnimationFrame(()=>requestAnimationFrame(start));
  }
  if(choice)choice.onclick=()=>{
    simple=!simple;
    syncChoice();
    if(simple)fallback(false);
    else prepareDesk();
  };
  function request(){
    if(!scheduled){scheduled=true;requestAnimationFrame(update)}
  }
  function measure(){
    const resize=w!==scene.clientWidth || h!==scene.clientHeight;
    const previous=points[paperIndex];
    w=scene.clientWidth; h=scene.clientHeight;
    travel=Math.max(1,work.getBoundingClientRect().top+window.scrollY);
    points=chapters.map(c=>c.getBoundingClientRect().top+window.scrollY);
    // If the Lab expands above the reader as it loads, keep the same line of
    // text in view. Never apply this adjustment while resizing or zooming.
    const delta=points[paperIndex]-previous;
    if(!resize && Math.abs(delta)>1 && window.scrollY>=previous-bar.offsetHeight-2){
      window.scrollBy({top:delta,behavior:'instant'});
    }
    lastLayout='';
    request();
  }
  function compatibilityView(p,small){
    const zoom=ease(clamp((p-.3)/.28));
    // The phone and desktop use the same 1672 by 941 frame from models/still.html.
    // Project the 460 by 330 desktop onto the rendered glass at its actual scale.
    const basis=small?Math.min(w*1.66,h*1.157):Math.min(w*1.098,h*1.777);
    const width=mix(basis,Math.max(w*5.25,h*7.4),zoom);
    const cx=mix(small?w*.459:w*.642,w*.5,zoom);
    const cy=mix(small?h*.649:h*.407,h*.5,zoom);
    const k=basis/1672;
    crt.style.transform='matrix3d('+[.997422*k,.0034269*k,0,.0001958,.162025*k,.86968*k,0,.0001509,0,0,1,0,890.768*k,264.371*k,0,1].join(',')+')';
    rig.style.width=basis+'px';
    rig.style.transform='translate3d('+(cx-width*.642)+'px,'+(cy-width*(941/1672)*.407)+'px,0) scale('+(width/basis)+')';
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
    position=immediate?target:mix(position,target,1-Math.exp(-Math.min(dt,.05)*20));
    if(Math.abs(target-position)<.0005)position=target;
    if(position!==target)request();
    const p=position;
    const slope=(a,b)=>ease(clamp((p-a)/(b-a)));
    const easeTo=paused?1:1-Math.exp(-dt*11);
    x=mix(x,sx,easeTo);ty=mix(ty,sy,easeTo);
    angle=mix(angle,orbit,easeTo);
    pitchAngle=mix(pitchAngle,pitchBias,easeTo);
    if(degaussLeft>0){
      degaussLeft=Math.max(0,degaussLeft-dt*1.05);
      crt.style.setProperty('--deg',degaussLeft.toFixed(3));
      if(degaussLeft===0)crt.classList.remove('degaussing');
    }
    inspect=Math.min(1-slope(.075,.38),mix(inspect,+inspecting,easeTo));
    if(inspect<.001)inspect=0;
    if(inspect>.999)inspect=1;
    const offstage=music.open || y>travel+h || document.hidden || dialog.open || $('#xp').open;
    // During an idle lake or diagram animation, leave the document alone.
    const layout=[w,h,y,p,inspect,paused,inspecting,degaussLeft>0].join('/');
    if(layout!==lastLayout){
      lastLayout=layout;
      layoutScene(paused,raw,p,slope,inspect);
    }
    if(draw && (!offstage || (dialog.open && !hasRendered))){
      if(!paused)time+=dt;
      let swapping=false;
      try{
        swapping=draw({p,w,h,small,x,y:ty,orbit:angle,inspect,chosen:Math.max(0,chosen),time,still:paused,on:root.dataset.power==='on',pitch:pitchAngle,focus:focusPreset,degauss:degaussLeft,brightness,contrast,scanlines,tray:trayOpen});
        hasRendered=true;
      }catch(e){console.warn('Using the static desk view.',e);fallback()}
      const moving=Math.abs(inspect-Number(inspecting))+Math.abs(angle-orbit)+Math.abs(pitchAngle-pitchBias)+Math.abs(sx-x)+Math.abs(sy-ty)+degaussLeft;
      if(!paused && draw && !offstage){
        if(swapping || moving>.004)request();
        else if(p<.64 && root.dataset.wallpaper==='lake' && root.dataset.power==='on')clockTimer=setTimeout(request,64);
      }
    }
    root.toggleAttribute('data-asleep',offstage);
    if(!draw && !offstage){
      compatibilityView(p,small);
      prepareDesk();
    }
  }
  function layoutScene(paused,raw,p,slope,inspect){
    bar.classList.toggle('solid',y>travel+h*.13 || (p>.4 && p<.8));
    const active=points.findLastIndex(n=>n<=y+Math.min(window.innerHeight*.36, h*.36));
    const section=chapters[active]?.id;
    for(const a of links){
      const current=a.hash==='#'+section;
      if(current && !a.hasAttribute('aria-current'))a.setAttribute('aria-current','location');
      if(!current && a.hasAttribute('aria-current'))a.removeAttribute('aria-current');
    }
    const part=p>.64?'work':'home';
    if(root.dataset.screen!==part)root.dataset.screen=part;
    const outgoing=Math.max(slope(.045,.16),inspect);
    const incoming=1-slope(.78,.94);
    const fadeLower=Math.max(slope(.014,.11),inspect);
    const iconFade=Math.max(slope(.285,.421),inspect);
    for(const el of lower){
      el.style.opacity=1-fadeLower;
      el.style.visibility=fadeLower===1?'hidden':'';
    }
    $('.walkman-hit').style.visibility=p>=.17||inspecting?'hidden':'';
    for(const hw of all('.hw-hit'))hw.style.visibility=p>=.17||inspecting?'hidden':'';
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
    openStudy.style.opacity=slope(.82,.95);
    openStudy.style.visibility=p<.81?'hidden':'';
    lineEls.forEach((span,k)=>{
      const t1=slope(.143+.019*k,.216+.019*k),t2=slope(.32+.012*k,.393+.012*k);
      span.style.opacity=paused?0:Math.min(t1,1-t2);
      span.style.transform='translateY('+((1-t1-t2)*.6)+'em)';
    });
    if(!paused && !compact.matches && y>travel){
      const top=points[paperIndex];
      figure.style.rotate=(-4+4*ease(clamp((y-top+h*.12)/h)))+'deg';
    }else figure.style.rotate='';
  }
  function preference(value){
    const old=travel,oldScroll=window.scrollY;
    root.dataset.motion=value;
    if(motion){
      motion.title=still()?'Resume motion':'Pause motion';
      motion.setAttribute('aria-label',motion.title);
    }
    sx=sy=0;
    measure();
    if(old===1 && !draw)compatibilityView(clamp(oldScroll/travel),compact.matches);
    // Keep the same reading position when the optional travel distance changes.
    if(old!==travel){
      position=null;
      const top=oldScroll>=old?oldScroll-old+travel:Math.round(oldScroll/old)*travel;
      window.scrollTo({top,behavior:'instant'});
    }
  }
  let pitchBias=0,pitchAngle=0,focusPreset=null,brightness=1,contrast=1,scanlines=1,degaussLeft=0,trayOpen=false;
  const presets=$('.inspect-presets'),presetButtons=all('[data-focus]');
  function setFocusPreset(name){
    focusPreset=name||null;
    if(name)pitchBias=0;
    presetButtons.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.focus||null)===focusPreset)));
    request();
  }
  presetButtons.forEach(b=>b.onclick=()=>{window.pcAudio?.click();setFocusPreset(b.dataset.focus)});
  function rotateMode(enable){
    inspecting=enable;
    drag=null;
    if(enable){orbit=-.88;angle=orbit;pitchBias=0;pitchAngle=0;setFocusPreset(null);window.scrollTo({top:0,behavior:'instant'})}
    root.dataset.inspect=String(enable);
    orbitButton.setAttribute('aria-pressed',String(enable));
    orbitButton.querySelector('span').textContent=enable?'Done':'Rotate PC';
    turns.forEach(n=>n.hidden=!enable);
    if(presets)presets.hidden=!enable;
    $('.intro').inert=enable;
    request();
  }
  function turn(amount,dy=0){
    if(amount||dy)focusPreset=null;
    orbit=Math.max(-1.13,Math.min(1.13,orbit+amount));
    pitchBias=Math.max(-.25,Math.min(.32,pitchBias+dy));
    presetButtons.forEach(b=>b.setAttribute('aria-pressed',String(!focusPreset && !b.dataset.focus)));
    request();
  }
  orbitButton.onclick=()=>rotateMode(!inspecting);
  turns.forEach((button,i)=>button.onclick=()=>turn(i?.41:-.41));
  document.addEventListener('keydown',e=>{
    if(!inspecting || $('#xp').open)return;
    if(e.key==='Escape'){rotateMode(false);orbitButton.focus({preventScroll:true})}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-.2:.2)}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();turn(0,e.key==='ArrowUp'?.08:-.08)}
  });
  world.addEventListener('pointerdown',e=>{
    if(!inspecting)return;
    e.preventDefault();world.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};
  });
  world.addEventListener('pointermove',e=>{
    if(drag===null||!world.hasPointerCapture(e.pointerId))return;
    turn((drag.x-e.clientX)*3/w,(e.clientY-drag.y)*1.2/h);drag={x:e.clientX,y:e.clientY};
  });
  world.addEventListener('lostpointercapture',()=>drag=null);
  journey.addEventListener('pointermove',event=>{
    if(still()||compact.matches||event.pointerType!=='mouse'||inspecting)return;
    if(event.target.closest('.xp-ui,.walkman-hit,.crt-osd,.hw-hit,.inspect,.switch'))return;
    sx=event.clientX/w*1.3-.65;sy=event.clientY/h*1.3-.65;request();
  },{passive:true});

  // LG 700E Monitor OSD + Degauss + Beetel Optical Tray & Headphone Mute Jack
  const osd=$('.crt-osd'),osdHit=$('.osd-hit'),ejectHit=$('.eject-hit'),jackHit=$('.jack-hit');
  function syncOsd(){
    if(!osd)return;
    osd.querySelector('[data-osd-val="bright"]').textContent=String(Math.round(brightness*100));
    osd.querySelector('[data-osd-val="contrast"]').textContent=String(Math.round(contrast*100));
    osd.querySelector('[data-osd-val="scan"]').textContent=scanlines?'On':'Off';
    crt.style.filter=`brightness(${brightness}) contrast(${contrast})`;
    crt.classList.toggle('no-scan',!scanlines);
    request();
  }
  function triggerDegauss(){
    if(root.dataset.power!=='on')return;
    degaussLeft=1;
    crt.classList.add('degaussing');
    window.pcAudio?.degauss();
    request();
  }
  if(osdHit && osd){
    osdHit.onclick=()=>{
      if(root.dataset.power!=='on')return;
      window.pcAudio?.click();
      osd.hidden=!osd.hidden;
      osdHit.setAttribute('aria-expanded',String(!osd.hidden));
    };
    osd.querySelector('.osd-x').onclick=()=>{osd.hidden=true;osdHit.setAttribute('aria-expanded','false')};
    osd.onclick=e=>{
      const btn=e.target.closest('[data-osd]');
      if(!btn)return;
      const k=btn.dataset.osd;
      if(k==='degauss'){triggerDegauss();return}
      window.pcAudio?.click();
      if(k==='bright-')brightness=Math.max(.65,+(brightness-.1).toFixed(2));
      if(k==='bright+')brightness=Math.min(1.35,+(brightness+.1).toFixed(2));
      if(k==='contrast-')contrast=Math.max(.65,+(contrast-.1).toFixed(2));
      if(k==='contrast+')contrast=Math.min(1.35,+(contrast+.1).toFixed(2));
      if(k==='scan')scanlines=scanlines?0:1;
      if(k==='reset'){brightness=1;contrast=1;scanlines=1}
      syncOsd();
    };
  }
  if(ejectHit){
    ejectHit.onclick=()=>{
      trayOpen=!trayOpen;
      ejectHit.setAttribute('aria-pressed',String(trayOpen));
      ejectHit.title=trayOpen?'Close Beetel DVD tray':'Beetel DVD-ROM · Eject tray';
      window.pcAudio?.eject();
      request();
    };
  }
  if(jackHit){
    jackHit.onclick=()=>{
      const m=window.pcAudio?.toggleMute() ?? false;
      jackHit.setAttribute('aria-pressed',String(m));
      jackHit.title=m?'Audio muted (click headphone jack to unmute)':'Front headphone jack · Mute/Unmute FX';
      if(!m)window.pcAudio?.click();
    };
  }
  journey.addEventListener('pointerleave',()=>{sx=sy=0;request()});
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  document.addEventListener('visibilitychange',request);
  document.fonts.ready.then(measure);
  root.dataset.engine='flat';
  syncChoice();
  if(motion)motion.onclick=()=>preference(still()?'on':'off');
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
    all('.paper section, .dr-head').forEach(n=>reveal.observe(n));
  }

  let bootTimer=0;
  function clearBoot(){
    clearTimeout(bootTimer);
    bootTimer=0;
    delete root.dataset.boot;
  }
  function finishLogin(){
    if(root.dataset.boot!=='login')return;
    clearTimeout(bootTimer);
    window.pcAudio?.logon();
    if(still()){clearBoot();request();return}
    root.dataset.boot='welcome';
    request();
    bootTimer=setTimeout(()=>{clearBoot();request()},580);
  }
  function bindBoot(host){
    if(!host)return;
    const loader=host.querySelector('.xp-boot-load');
    const user=host.querySelector('.xp-login-user');
    const off=host.querySelector('.xp-login-power');
    if(loader)loader.onclick=()=>{
      if(root.dataset.boot!=='loading')return;
      clearTimeout(bootTimer);
      root.dataset.boot='login';
      if($('#xp').open)host.querySelector('.xp-login-user')?.focus({preventScroll:true});
      request();
    };
    if(user)user.onclick=finishLogin;
    if(off)off.onclick=()=>{
      if($('#xp').open)$('#xp').close();
      if(root.dataset.power==='on')power();
    };
  }
  function startBoot(){
    clearTimeout(bootTimer);
    if(still()){
      root.dataset.boot='login';
      return;
    }
    root.dataset.boot='loading';
    bootTimer=setTimeout(()=>{
      if(root.dataset.power!=='on'||root.dataset.boot!=='loading')return;
      root.dataset.boot='login';
      if($('#xp').open)document.querySelector('#xp .xp-login-user')?.focus({preventScroll:true});
      request();
    },2200);
  }
  function power(){
    const on=root.dataset.power==='off';
    root.dataset.toggled='true';
    root.dataset.power=on?'on':'off';
    $('.display').inert=!on;
    if(on){startBoot();window.pcAudio?.degauss();}
    else{clearBoot();if(osd)osd.hidden=true;window.pcAudio?.logoff();}
    request();
    all('.switch').forEach((key,i)=>{
      key.title='Turn '+(i?'computer':'screen')+(on?' off':' on');
      key.setAttribute('aria-label',key.title);
    });
  }
  all('.switch,.wake').forEach(button=>button.onclick=power);
  window.setupDesktop({request,power});
  const bootProto=$('.display .xp-boot');
  if(bootProto){
    const largeBoot=bootProto.cloneNode(true);
    document.querySelector('#xp .xp-large')?.append(largeBoot);
    bindBoot(bootProto);
    bindBoot(largeBoot);
  }
  const menu=$('#nav'), menuButton=$('.hamb');
  if(menu && menuButton){
    function toggleMenu(show){
      menu.hidden=!show;
      menuButton.setAttribute('aria-expanded',String(show));
      menuButton.setAttribute('aria-label',show?'Close menu':'Menu');
      menuButton.querySelector('use').setAttribute('href',show?'#xmark':'#navlines');
    }
    menuButton.onclick=()=>toggleMenu(menu.hidden);
    document.addEventListener('click',event=>{
      if(!menuButton.contains(event.target) && (!choice || !choice.contains(event.target))) toggleMenu(false);
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&!menu.hidden){toggleMenu(false);menuButton.focus()}
    });
    compact.addEventListener('change',()=>toggleMenu(false));
    all('#nav a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
    $('#bar')?.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))toggleMenu(false)});
  }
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
  const jumps=all('[data-jump]');
  function trackReader(){
    if(!dialog.open || !reader.firstElementChild)return;
    const threshold=Math.max(100,dialog.clientHeight*.29);
    const end=dialog.scrollHeight-dialog.scrollTop-dialog.clientHeight<4;
    const active=end?jumps.length-1:Math.max(0,jumps.findLastIndex(b=>
      reader.querySelector(b.dataset.jump).getBoundingClientRect().top<=threshold));
    jumps.forEach((b,i)=>{
      if(active===i)b.setAttribute('aria-current','location');
      else b.removeAttribute('aria-current');
    });
  }
  dialog.addEventListener('scroll',trackReader,{passive:true});
  window.addEventListener('resize',trackReader);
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
    trackReader();
    request();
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
  jumps.forEach(button=>button.onclick=()=>{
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
    if(hash==='#home'||hash==='#work')position=null;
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
      if(hash==='#devops' && history.state?.project)window.selectTrace(history.state.project);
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
  // Font metrics and late media can affect sibling positions without changing
  // the camera geometry.
  window.addEventListener('load',measure,{once:true});
  // Expose the controls only once the reading path and all inputs are wired.
  preference(preferStill.matches?'off':'on');
  syncHistory();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateTime()});
  if('ResizeObserver' in window)new ResizeObserver(trackReader).observe(reader);
  // A lazily mounted instrument can change the position of later chapters.
  if(location.hash && !dialog.open){
    const first=location.hash;
    window.addEventListener('load',()=>{
      if(first===location.hash && !dialog.open)visit(first,true,false,history.state?.project);
    },{once:true});
  }

  // Start directly on the retro XP boot screen and hold at the user login tile
  // until the visitor clicks it. Scrolling straight to Work remains unblocked.
  if(root.dataset.power==='on')startBoot();
  bio.addEventListener('focusin',event=>{
    if(event.target.matches(':focus-visible') && window.scrollY>h*.18){position=null;window.scrollTo({top:0,behavior:'instant'})}
  });
})();
