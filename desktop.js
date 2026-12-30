'use strict';
// These are desktop references. A shortcut opens a small, readable information
// window. No game is installed, emulated or launched.
const desktopEntries={
  computer:['My Computer','2008 · Windows XP','An LG 700E monitor, a Beetel Cherry tower, a full-size keyboard and a wired mouse. This is the computer my father invited me to try.'],
  maxpayne:['Max Payne 2','2003 · The Fall of Max Payne','A crime story told through comic panels. Even the spaces between missions are part of the mystery.'],
  igi:['I.G.I.-2','2003 · Covert Strike','A map, a guard route and a choice of entrances. A single change of plan can make the same mission play out differently.'],
  luxor:['Luxor','2005 · MumboJumbo','One well-placed shot can join two groups of marbles. The chain reaction is the reward for seeing a few moves ahead.'],
  hitman:['Hitman 2','2002 · Silent Assassin','Each location is a puzzle in timing. Watching a routine unfold can reveal a route that was there all along.']
};
window.setupDesktop=function({request,power}){
  const root=document.documentElement;
  const dialog=document.querySelector('#xp');
  const display=document.querySelector('.display');
  const get=s=>dialog.querySelector(s);
  const large=get('.xp-large'),menu=get('.xp-menu'),info=get('.xp-window');
  // Reuse the exact same controls on a touch-sized desk, without duplicating IDs.
  const controls=display.querySelector('.xp-ui').cloneNode(true);
  const paper=display.querySelector('#wallpaper').cloneNode();
  paper.removeAttribute('id');
  paper.className='xp-paper';
  const lake=document.createElement('canvas');
  lake.width=480;lake.height=340;lake.className='xp-lake';
  large.prepend(paper,lake,controls);
  const start=get('.xp-start');
  const sky=get('.xp-zoom');
  sky.setAttribute('aria-label','Show desktop');
  sky.title='Show desktop';
  sky.tabIndex=-1;
  sky.setAttribute('aria-hidden','true');
  const shortcuts=controls.querySelectorAll('.xp-games button');
  shortcuts.forEach(b=>get('.xp-pins').append(b.cloneNode(true)));
  const active=key=>controls.querySelector('[data-xp="'+key+'"]');
  let last=start;
  function paperLabel(){
    const alt=root.dataset.wallpaper==='xp';
    get('[data-xp="wallpaper"]').textContent=alt?'Use pixel lake':'Use XP wallpaper';
    if(!alt)lake.getContext('2d').drawImage(document.querySelector('#lake'),0,0);
  }
  function show(key){
    const opening=!dialog.open;
    if(opening){paperLabel();dialog.showModal()}
    if(key==='start' && !opening && !menu.hidden)key='desktop';
    menu.hidden=key!=='start';
    start.setAttribute('aria-expanded',String(!menu.hidden));
    info.hidden=!Object.hasOwn(desktopEntries,key);
    controls.querySelectorAll('nav').forEach(n=>n.inert=!menu.hidden || !info.hidden);
    if(!menu.hidden){
      last=start;
      get('.xp-pins button').focus();
    }else if(!info.hidden){
      last=active(key);
      const [name,details,note]=desktopEntries[key];
      get('#xp-heading').textContent=key==='computer'?'System Properties':name+' Properties';
      get('.xp-symbol').dataset.game=key;
      get('.xp-symbol').replaceChildren(last.firstElementChild.cloneNode(true));
      get('.xp-content h3').textContent=name;
      get('.xp-content small').textContent=details;
      get('.xp-note').textContent=note;
      get('.xp-actions button').focus();
    }else if(opening)get('.xp-close').focus();
    else last.focus();
  }
  function handle(e){
    const target=e.target.closest('[data-xp]');
    if(!target)return;
    const key=target.dataset.xp;
    if(key==='power'){dialog.close();power();return}
    if(key==='wallpaper'){
      root.dataset.wallpaper=root.dataset.wallpaper==='xp'?'lake':'xp';
      paperLabel();show('desktop');request();return;
    }
    show(key);
  }
  display.addEventListener('click',handle);
  dialog.addEventListener('click',e=>{
    if(e.target===dialog || e.target.closest('.xp-close'))dialog.close();
    else handle(e);
  });
  dialog.addEventListener('cancel',e=>{
    if(!menu.hidden || !info.hidden){e.preventDefault();show('desktop')}
  });
  dialog.addEventListener('close',()=>{
    menu.hidden=true;info.hidden=true;
    controls.querySelectorAll('nav').forEach(n=>n.inert=false);
    start.setAttribute('aria-expanded','false');
    request();
  });
  document.querySelector('#wallpaper').addEventListener('error',()=>{
    root.dataset.wallpaper='lake';request();
  });
};
