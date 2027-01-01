// Disc selection is entirely local. Browsing My Music never starts audio.
window.setupMusic=function(request){
  const box=document.querySelector('#music'),pick=selector=>box.querySelector(selector);
  const rows=Array.from(box.querySelectorAll('[data-song]'));
  const lid=pick('.wm-deck'),note=pick('.wm-note'),play=pick('.wm-toggle'),seek=pick('input');
  const canvas=pick('#wm-canvas');
  const [elapsed,total]=box.querySelectorAll('time');
  const prev=pick('.wm-prev'),next=pick('.wm-next');
  let index=0,audio=null,inserting=false,timer,stageTimer,player3d=null,sceneLoading=false;
  const count=rows.length;
  const title=()=>rows[index].querySelector('span').textContent;
  const pad=value=>String(value).padStart(2,'0');
  const clock=value=>Math.floor(value/60)+':'+pad(Math.floor(value%60));
  const reduced=()=>document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
  pick('.wm-list h3 small').textContent=count+' '+(count===1?'track':'tracks');
  prev.hidden=next.hidden=count<=1;
  pick('.wm-deck-controls').hidden=!count;
  function setStage(name){
    if(lid.dataset)lid.dataset.stage=name;
  }
  function mountPlayer(){
    if(player3d||!canvas||typeof window.createWalkman!=='function')return;
    try{
      player3d=window.createWalkman(canvas,control=>{
        if(control<0)prev.onclick();
        else if(control>0)next.onclick();
        else play.onclick();
      });
      if(player3d){
        canvas.hidden=false;
        lid.classList.add('ready-3d');
        player3d.rest(false);
      }
    }catch{player3d=null}
  }
  function ensurePlayer(){
    if(player3d||sceneLoading||!canvas)return;
    if(typeof window.createWalkman==='function'){mountPlayer();return}
    const tpl=document.querySelector('#scene-source');
    const source=tpl?.content?.querySelector('script');
    if(!source)return;
    sceneLoading=true;
    const script=document.createElement('script');
    const done=()=>{
      script.remove();sceneLoading=false;
      if(box.open)mountPlayer();
    };
    if(source.hasAttribute('src')){
      script.onload=script.onerror=done;
      script.src=source.getAttribute('src');
      document.head.append(script);
    }else{
      script.textContent=source.textContent;
      document.head.append(script);
      done();
    }
  }
  function timeline(){
    const time=audio&&!inserting?audio.currentTime:0;
    const duration=Number.isFinite(audio?.duration)?audio.duration:0;
    seek.disabled=!duration||inserting;
    seek.max=duration;seek.value=time;
    seek.setAttribute('aria-valuetext',clock(time)+' of '+clock(duration));
    elapsed.textContent=clock(time);total.textContent=clock(duration);
    pick('.wm-lid b').textContent=(count?pad(index+1):'--')+'  '+clock(time);
  }
  function status(text,playing=false){
    note.textContent=text;
    play.setAttribute('aria-label',playing?'Pause':'Play');
  }
  function stop(){
    clearTimeout(timer);
    clearTimeout(stageTimer);
    inserting=false;
    lid.classList.remove('loading');
    setStage('ready');
    player3d?.stop?.();
    if(audio){
      const old=audio;audio=null;
      old.pause();old.removeAttribute('src');old.load();
    }
    timeline();
  }
  function mark(){
    rows.forEach((row,i)=>i===index?row.setAttribute('aria-current','true'):row.removeAttribute('aria-current'));
    pick('.wm-current').textContent=title();
    const list=pick('.wm-tracks'),row=rows[index];
    list.scrollTop=row.offsetTop-(list.clientHeight-row.offsetHeight)/2;
  }
  function start(source){
    source.play().catch(()=>{
      if(audio===source&&!source.error&&!inserting&&source.paused)status('Press Play to start the disc.');
    });
  }
  function select(i){
    stop();
    index=(i+count)%count;mark();
    const source=audio=new Audio();
    source.preload='metadata';
    const on=(event,listener)=>source.addEventListener(event,()=>{if(audio===source)listener()});
    on('loadedmetadata',timeline);on('timeupdate',timeline);
    on('waiting',()=>{if(!inserting)status('Loading audio…',!source.paused)});
    on('playing',()=>{if(!inserting){setStage('play');status('Playing',true)}});
    on('pause',()=>{if(!source.ended&&!source.error){setStage('ready');status('Paused')}});
    on('ended',()=>{
      if(inserting)return;
      if(index+1<count)select(index+1);
      else{setStage('ready');status('End of disc')}
    });
    on('error',()=>{stop();status('Can’t read this track. Try another disc or an MP3 copy.')});
    source.src=rows[index].dataset.song;
    // Begin silently in the click handler for mobile playback policies.
    // Reset to the first sample when the lid closes so the intro is audible.
    inserting=!reduced();
    if(inserting){
      void lid.offsetWidth;
      lid.classList.add('loading');
      setStage('open');
      status('Loading disc…',true);
      player3d?.load?.(1300);
      source.muted=true;
      timer=setTimeout(()=>{
        if(audio!==source)return;
        inserting=false;lid.classList.remove('loading');
        if(source.currentTime>0)source.currentTime=0;
        source.muted=false;timeline();
        if(source.paused)start(source);
        else{setStage('play');status(source.readyState>=3?'Playing':'Loading audio…',true)}
      },1300);
      stageTimer=setTimeout(()=>{
        if(audio===source&&inserting)setStage('seat');
      },420);
    }else{
      player3d?.rest?.(false);
      setStage('play');
      status('Loading audio…',true);
    }
    start(source);
  }
  play.onclick=()=>{
    if(!audio){select(index);return}
    if(inserting){stop();player3d?.rest?.(false);status('Stopped');return}
    if(audio.paused){if(audio.ended)audio.currentTime=0;start(audio)}
    else audio.pause();
  };
  prev.onclick=()=>select(index-1);
  next.onclick=()=>select(index+1);
  seek.oninput=()=>{if(audio&&!seek.disabled){audio.currentTime=Number(seek.value);timeline()}};
  rows.forEach((row,i)=>row.onclick=()=>select(i));
  function open(autoplay){
    box.showModal();box.scrollTop=0;request();
    ensurePlayer();
    if(!count){setStage('ready');player3d?.rest?.(false);status('The folder is empty. Add tracks in assets/music and run Refresh.cmd.');return}
    if(autoplay)select(index);
    else{mark();timeline();setStage('ready');player3d?.rest?.(false);status('Choose a track to load the disc.')}
  }
  window.openMusicFolder=()=>open(false);
  document.querySelector('.walkman-hit').onclick=()=>open(true);
  pick('.wm-close').onclick=()=>box.close();
  box.addEventListener('close',()=>{if(!box.open){stop();request()}});
  box.addEventListener('click',e=>{
    const rect=box.getBoundingClientRect();
    if(e.target===box && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom))box.close();
  });
  window.addEventListener('resize',()=>{if(box.open)player3d?.resize?.()});
  window.addEventListener('pagehide',()=>{if(box.open){stop();box.close()}});
};
