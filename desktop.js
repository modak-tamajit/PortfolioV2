'use strict';
// These four historical game shortcuts open Properties. Desktop programs
// mount separately and never require installation.
const desktopEntries={
  computer:['My Computer','2008 · Windows XP','An LG 700E monitor, a Beetel Cherry tower, a pull-out keyboard tray and a wired mouse. My father sat me down here in 2008.'],
  recycle:['Recycle Bin','Empty · 0 items','Nothing deleted here — old drafts, school projects and weekend experiments all stayed on the drive.'],
  maxpayne:['Max Payne 2','2003 · The Fall of Max Payne','A crime story told through comic panels. Even the spaces between missions are part of the mystery.'],
  igi:['Project I.G.I.','2000 · I’m Going In','A map, a guard route and a choice of entrances. A single change of plan can make the same mission play out differently.'],
  luxor:['Luxor','2005 · MumboJumbo','One well-placed shot can join two groups of marbles. The chain reaction is the reward for seeing a few moves ahead.'],
  hitman:['Hitman 2','2002 · Silent Assassin','Each location is a puzzle in timing. Watching a routine unfold can reveal a route that was there all along.']
};
window.setupDesktop=function({request,power}){
  const root=document.documentElement;
  const dialog=document.querySelector('#xp');
  const display=document.querySelector('.display');
  const launcher=document.querySelector('.inspect [data-xp="desktop"]');
  const wallpaper=display.querySelector('#wallpaper');
  const get=s=>dialog.querySelector(s);
  const large=get('.xp-large'),menu=get('.xp-menu'),info=get('.xp-window');
  // Reuse the exact same controls on a touch-sized desk, without duplicating IDs.
  const controls=display.querySelector('.xp-ui').cloneNode(true);
  // The original SVG paint servers and symbols are shared across every view.
  controls.querySelector('.xp-paints').remove();
  const paper=wallpaper.cloneNode();
  paper.removeAttribute('id');
  paper.className='xp-paper';
  const lake=document.createElement('canvas');
  lake.width=480;lake.height=340;lake.className='xp-lake';
  large.prepend(paper,lake,controls);
  const start=get('.xp-start');
  menu.id='xp-start-menu';
  start.setAttribute('aria-controls',menu.id);
  get('.xp-content small').id='xp-version';
  get('.xp-note').id='xp-description';
  get('.xp-return').setAttribute('aria-describedby','xp-version xp-description');
  // Clicking the wallpaper dismisses a window. The taskbar offers the same
  // action to keyboard users without placing a full-screen button in Tab order.
  get('.xp-zoom').remove();
  const programs=window.desktopPrograms?.(dialog,controls);
  const options=get('.xp-options'),context=get('.xp-context'),appearance=get('.xp-appearance');
  const background=get('.xp-background'),size=get('.xp-size'),apply=get('[data-setting="apply"]');
  const allIcons=[...controls.querySelectorAll('nav .xp-icon')];
  const taskbar=controls.querySelector('.xp-taskbar');
  const shortcuts=controls.querySelectorAll('.xp-tools button,.xp-games button');
  shortcuts.forEach(b=>get('.xp-pins').append(b.cloneNode(true)));
  // Keep the miniature shortcuts clickable while avoiding eleven duplicate,
  // hard-to-see Tab stops in front of the full-size controls.
  if(launcher){
    const label=launcher.querySelector('span');
    function syncLabel(){
      const off=root.dataset.power==='off';
      const text=off?'Wake computer':'Open desktop';
      if(label)label.textContent=text;
      launcher.title=text;
      launcher.setAttribute('aria-label',text);
      if(off){
        launcher.removeAttribute('aria-haspopup');
        launcher.removeAttribute('aria-controls');
      }else{
        launcher.setAttribute('aria-haspopup','dialog');
        launcher.setAttribute('aria-controls',dialog.id);
      }
    }
    syncLabel();
    new MutationObserver(syncLabel).observe(root,{attributes:true,attributeFilter:['data-power']});
    launcher.addEventListener('click',()=>{
      if(root.dataset.power==='off')power();
      else show('desktop');
    });
    display.querySelectorAll('.xp-ui button,.xp-ui a').forEach(n=>n.tabIndex=-1);
    display.querySelector('.xp-start').removeAttribute('aria-expanded');
  }
  // Start menu icons share their original source with the desktop.
  const places=menu.querySelectorAll('nav>*');
  const sourceIcons=['[data-xp="documents"]','.xp-quick','.xp-tray','[data-xp="computer"]',
    '[href="#about"]','[data-xp="resume"]',null,'[href="#contact"]'];
  places.forEach((entry,i)=>{
    if(sourceIcons[i])entry.prepend(controls.querySelector(sourceIcons[i]+' svg').cloneNode(true));
  });
  menu.addEventListener('keydown',event=>{
    const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
    if(!keys.includes(event.key))return;
    const a=Array.from(menu.querySelectorAll('.xp-pins button')),b=Array.from(places);
    const items=a.includes(event.target)?a:b;
    const pos=items.indexOf(event.target);
    if(pos<0)return;
    const other=items===a?b:a;
    event.preventDefault();
    if(event.key==='ArrowLeft'||event.key==='ArrowRight')other[Math.min(pos,other.length-1)].focus();
    else items[(pos+items.length+(event.key==='ArrowDown'?1:-1))%items.length].focus();
  });
  const active=key=>controls.querySelector('[data-xp="'+key+'"]');
  let last=start;
  function paperLabel(){
    const alt=root.dataset.wallpaper==='xp';
    if(alt && wallpaper.src && wallpaper.src!==paper.src)paper.src=wallpaper.src;
    get('[data-xp="wallpaper"]').textContent=alt?'Use pixel lake':'Use XP wallpaper';
    if(!alt)lake.getContext('2d').drawImage(document.querySelector('#lake'),0,0);
  }
  // The full-size desktop accepts mouse, touch and keyboard. The CRT itself
  // always keeps its one-tap shortcuts. All preferences last for this visit.
  let doubleClick=false,drag=null,ignoreClick=null;
  large.dataset.size='normal';
  function dismissOptions(focus){
    if(context.hidden)return;
    context.hidden=true;
    options.setAttribute('aria-expanded','false');
    if(focus)options.focus();
  }
  function desktopOptions(x=8,y=8){
    if(!appearance.hidden || !info.hidden || !menu.hidden)show('desktop');
    context.hidden=false;
    options.setAttribute('aria-expanded','true');
    const edge=(p,length)=>Math.max(0,Math.min(p,length));
    context.style.left=edge(x,large.clientWidth-context.offsetWidth)+'px';
    context.style.top=edge(y,large.clientHeight-taskbar.offsetHeight-context.offsetHeight)+'px';
    context.querySelector('button').focus({preventScroll:true});
  }
  function preview(){
    const canvas=get('.xp-preview canvas');
    const source=background.value==='xp'?wallpaper:document.querySelector('#lake');
    const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
    const scale=Math.max(canvas.width/w,canvas.height/h);
    const screen=canvas.getContext('2d');
    screen.clearRect(0,0,canvas.width,canvas.height);
    if(w && h && (source!==wallpaper || wallpaper.naturalWidth))
      screen.drawImage(source,(canvas.width-w*scale)/2,(canvas.height-h*scale)/2,w*scale,h*scale);
    apply.disabled=background.value===root.dataset.wallpaper && size.value===large.dataset.size;
  }
  function rearrange(){
    drag=null;
    for(const icon of allIcons){
      icon.style.translate='';
      icon.classList.remove('xp-moving');
    }
  }
  function controlOptions(button){
    const action=button.dataset.option;
    dismissOptions(true);
    if(action==='arrange'){rearrange();return}
    if(action==='toggle'){
      const hidden=controls.toggleAttribute('data-icons-hidden');
      button.setAttribute('aria-pressed',String(!hidden));
    }
    if(action==='click'){
      doubleClick=!doubleClick;
      button.setAttribute('aria-pressed',String(doubleClick));
      controls.toggleAttribute('data-double-click',doubleClick);
    }
    if(action==='theme'){
      show('desktop');
      appearance.hidden=false;
      controls.inert=true;
      background.value=root.dataset.wallpaper;
      size.value=large.dataset.size;
      preview();
      appearance.scrollTop=0;
      background.focus({preventScroll:true});
    }
  }
  function closeAppearance(){
    appearance.hidden=true;
    controls.inert=false;
    options.focus();
  }
  function savePreferences(action){
    if(action!=='cancel'){
      root.dataset.wallpaper=background.value;
      large.dataset.size=size.value;
      paperLabel();request();preview();
    }
    if(action!=='apply')closeAppearance();
  }
  background.onchange=size.onchange=preview;
  options.onclick=()=>context.hidden?desktopOptions(large.clientWidth,1):dismissOptions(true);
  dialog.addEventListener('pointerdown',e=>{
    if(!context.hidden && !e.target.closest('.xp-context,.xp-options'))dismissOptions(false);
  });
  controls.addEventListener('contextmenu',e=>{
    if(e.target.closest('.xp-taskbar'))return;
    e.preventDefault();
    const r=large.getBoundingClientRect();
    desktopOptions(e.clientX-r.left,e.clientY-r.top);
  });
  dialog.addEventListener('keydown',e=>{
    if(e.shiftKey && e.key==='F10'){
      e.preventDefault();
      desktopOptions();
      return;
    }
    if(!context.hidden){
      if(e.key==='Tab'){dismissOptions(false);return}
      const items=[...context.querySelectorAll('button')],i=items.indexOf(e.target);
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        items[(i+items.length+(e.key==='ArrowDown'?1:-1))%items.length].focus();
      }
      return;
    }
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!direction || !allIcons.includes(e.target))return;
    e.preventDefault();
    const [x,y]=direction,from=e.target.getBoundingClientRect();
    let nearest,rank=Infinity;
    for(const icon of allIcons){
      const to=icon.getBoundingClientRect(),dx=to.x-from.x,dy=to.y-from.y;
      const forward=x*dx+y*dy,score=forward+Math.abs(x*dy-y*dx)*3;
      if(forward>1 && score<rank){nearest=icon;rank=score}
    }
    nearest?.focus({preventScroll:true});
  });

  // Snap a moved shortcut to an 8px grid. An occupied slot restores the
  // original position, so moving one icon never hides another shortcut.
  controls.addEventListener('dragstart',e=>{if(e.target.closest('.xp-icon'))e.preventDefault()});
  controls.addEventListener('pointerdown',e=>{
    ignoreClick=null;
    const icon=e.target.closest('.xp-icon');
    if(!icon || e.button!==0 || e.pointerType!=='mouse' || programs?.visible)return;
    const [x=0,y=0]=icon.style.translate.split(' ').map(s=>parseFloat(s)||0);
    drag={icon,id:e.pointerId,startX:e.clientX,startY:e.clientY,x,y,original:icon.getBoundingClientRect(),moving:false};
  });
  controls.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId!==drag.id || !(e.buttons&1))return;
    const {icon,startX,startY,original,x,y}=drag;
    const dx=e.clientX-startX,dy=e.clientY-startY;
    if(!drag.moving){
      if(Math.hypot(dx,dy)<5)return;
      drag.moving=true;
      icon.setPointerCapture(e.pointerId);
      icon.classList.add('xp-moving');
    }
    const pane=large.getBoundingClientRect();
    const snap=(delta,min,max)=>Math.min(max,Math.max(min,Math.round(delta/8)*8));
    const left=x+snap(dx,pane.left-original.left,pane.right-original.right);
    const top=y+snap(dy,pane.top-original.top,pane.bottom-original.bottom-taskbar.offsetHeight);
    icon.style.translate=left+'px '+top+'px';
  });
  function drop(e){
    if(!drag || drag.id!==e.pointerId)return;
    const {icon,x,y,moving}=drag;
    drag=null;
    if(!moving)return;
    ignoreClick=icon;
    icon.classList.remove('xp-moving');
    const r=icon.getBoundingClientRect();
    if(e.type!=='pointerup' || allIcons.some(sibling=>{
      if(icon===sibling)return false;
      const b=sibling.getBoundingClientRect();
      return r.right>b.left+8 && r.left<b.right-8 && r.top<b.bottom-8 && r.bottom>b.top+8;
    }))icon.style.translate=x+'px '+y+'px';
  }
  controls.addEventListener('pointerup',drop);
  controls.addEventListener('pointercancel',drop);
  controls.addEventListener('lostpointercapture',drop);
  controls.addEventListener('click',e=>{
    const icon=e.target.closest('.xp-icon');
    if(!icon)return;
    const mouse=e.detail>0 && (e.pointerType==='mouse' || !e.pointerType && !e.sourceCapabilities?.firesTouchEvents);
    if(mouse && (icon===ignoreClick || doubleClick && e.detail===1)){
      e.preventDefault();
      e.stopPropagation();
      icon.focus({preventScroll:true});
    }
    ignoreClick=null;
  });
  if('ResizeObserver' in window){
    let width=0,height=0;
    new ResizeObserver(()=>{
      if(!large.clientWidth)return;
      if(width && (width!==large.clientWidth || height!==large.clientHeight)){
        rearrange();dismissOptions(false);
      }
      width=large.clientWidth;height=large.clientHeight;
    }).observe(large);
  }
  function show(key,task){
    dismissOptions(false);
    if(!appearance.hidden)closeAppearance();
    const opening=!dialog.open;
    if(opening){paperLabel();dialog.showModal();dialog.scrollTop=0}
    if(key==='start' && !opening && !menu.hidden)key=programs?.visible?programs.selected:'desktop';
    if(key==='restore'){
      const target=task||programs?.selected;
      key=programs?.visible && target===programs.selected?'desktop':target||'desktop';
    }
    if(key==='quit'){programs?.close();key='desktop'}
    if(key==='minimize')key='desktop';
    const app=programs?.supported(key);
    if(!app && key!=='start')programs?.hide();
    const frame=get('.desk-window');
    frame.inert=key==='start';
    menu.hidden=key!=='start';
    start.setAttribute('aria-expanded',String(!menu.hidden));
    info.hidden=app || !Object.hasOwn(desktopEntries,key);
    get('.xp-show').disabled=menu.hidden && info.hidden && !app;
    controls.querySelectorAll('nav').forEach(n=>n.inert=!menu.hidden || !info.hidden);
    // Exposed shortcuts are clickable behind smaller windows. Do not send
    // keyboard focus beneath a window when tabbing through its controls.
    controls.querySelectorAll('nav .xp-icon').forEach(n=>n.tabIndex=app?-1:0);
    if(app){
      last=active(key);
      programs.open(key);
    }else if(!menu.hidden){
      last=start;
      menu.scrollTop=0;
      get('.xp-pins button').focus();
    }else if(!info.hidden){
      last=active(key);
      const [name,details,note]=desktopEntries[key];
      get('#xp-heading').textContent=key==='computer'?'System Properties':name+' Properties';
      get('.xp-symbol').dataset.game=key;
      get('.xp-symbol').replaceChildren(last.firstElementChild.cloneNode(true));
      get('.xp-content h3').textContent=name;
      const year=get('.xp-bar').dataset.year||'2008';
      get('.xp-content small').textContent=key==='computer'?details.replace('2008',year):details;
      get('.xp-product').hidden=key!=='computer';
      get('.xp-specs').hidden=key!=='computer';
      get('.xp-actions a').hidden=key==='computer'||key==='recycle';
      get('.xp-note').textContent=key==='computer'?note.replace('2008',year):note;
      info.scrollTop=0;
      get('.xp-return').focus();
    }else if(opening)get('.xp-close').focus();
    else last.focus();
  }
  function dismiss(){
    dialog.close();
    launcher?.focus({preventScroll:true});
  }
  function handle(e){
    const option=e.target.closest('[data-option]'),setting=e.target.closest('[data-setting]');
    if(option){controlOptions(option);return}
    if(setting){savePreferences(setting.dataset.setting);return}
    const target=e.target.closest('[data-xp]');
    if(!target)return;
    const key=target.dataset.xp;
    if(key==='power'){window.pcAudio?.logoff();dismiss();power();return}
    if(key==='music'){
      if(!menu.hidden)show(programs?.visible?programs.selected:'desktop');
      window.openMusicFolder();
      return;
    }
    if(key==='wallpaper'){
      root.dataset.wallpaper=root.dataset.wallpaper==='xp'?'lake':'xp';
      paperLabel();show('desktop');request();return;
    }
    show(key,target.dataset.task);
  }
  display.addEventListener('click',handle);
  dialog.addEventListener('click',e=>{
    if(e.target===dialog || e.target.closest('.xp-close,.xp-leave'))dismiss();
    else if(e.target===controls && !menu.hidden && programs?.visible)show(programs.selected);
    else if(e.target===controls && (!menu.hidden || !info.hidden || programs?.visible))show('desktop');
    else handle(e);
  });
  dialog.addEventListener('cancel',e=>{
    e.preventDefault();
    if(!context.hidden)dismissOptions(true);
    else if(!appearance.hidden)closeAppearance();
    else if(!menu.hidden && programs?.visible)show(programs.selected);
    else if(!menu.hidden || !info.hidden || programs?.visible)show('desktop');
    else dismiss();
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    programs?.closeAll();
    menu.hidden=true;info.hidden=true;
    dismissOptions(false);appearance.hidden=true;controls.inert=false;
    controls.querySelectorAll('nav').forEach(n=>n.inert=false);
    controls.querySelectorAll('nav .xp-icon').forEach(n=>n.tabIndex=0);
    start.setAttribute('aria-expanded','false');
    request();
  });
  wallpaper.addEventListener('load',()=>{if(dialog.open)paperLabel();if(!appearance.hidden)preview()});
  wallpaper.addEventListener('error',()=>{
    root.dataset.wallpaper='lake';
    if(dialog.open)paperLabel();
    request();
  });
};
