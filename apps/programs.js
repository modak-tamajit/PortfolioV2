// One foreground window. Keep minimized sessions and their task buttons until closed.
(() => {
  'use strict';
  const apps = window.deskApps ||= {};
  apps.resume = host => {
    const content=document.querySelector('#resume-source').content.textContent.trim();
    const box=document.createElement('div');
    box.className='notepad';
    box.innerHTML='<div class="pad-tools"><a download="Resume.txt">Save as .txt</a><button aria-pressed="true">Word wrap</button><button>Find</button></div><div class="pad-find" hidden><input type="search" aria-label="Text to find" placeholder="Find in résumé"><button>Find next</button><output></output></div><textarea readonly spellcheck="false" aria-label="Tamajit Modak résumé"></textarea><div class="pad-foot">Read only &nbsp; | &nbsp; UTF-8</div>';
    host.append(box);
    const value=content.replace(/\r\n?/g,'\n');
    const text=box.querySelector('textarea'),find=box.querySelector('.pad-find');
    const [wrap,toggle,next]=box.querySelectorAll('button');
    const input=box.querySelector('input'),report=box.querySelector('output');
    const url=URL.createObjectURL(new Blob([value.replace(/\n/g,'\r\n')],{type:'text/plain;charset=utf-8'}));
    box.querySelector('a').href=url;
    text.value=value;
    wrap.onclick=()=>{
      text.wrap=text.wrap==='off'?'soft':'off';
      wrap.setAttribute('aria-pressed',String(text.wrap!=='off'));
    };
    toggle.onclick=()=>{
      find.hidden=!find.hidden;
      if(!find.hidden)input.focus();
    };
    function locate(){
      const word=input.value.toLowerCase(),body=value.toLowerCase();
      if(!word){input.focus();return}
      let pos=body.indexOf(word,text.selectionEnd);
      if(pos<0)pos=body.indexOf(word);
      if(pos<0){report.textContent='No match';return}
      report.textContent='';
      text.focus();text.setSelectionRange(pos,pos+word.length);
      // Mirror the exact textarea width and wrapping so a phone can also
      // scroll directly to results many pages down the document.
      const shadow=text.cloneNode(false);
      shadow.setAttribute('aria-hidden','true');
      shadow.tabIndex=-1;
      shadow.style.cssText='position:absolute;visibility:hidden;overflow:hidden;height:1px;width:'+(text.clientWidth+2)+'px';
      shadow.value=value.slice(0,pos+word.length);
      text.after(shadow);
      text.scrollTop=shadow.scrollHeight-text.clientHeight/2;
      shadow.remove();
    }
    next.onclick=locate;
    input.onkeydown=e=>{if(e.key==='Enter')locate()};
    return ()=>URL.revokeObjectURL(url);
  };
  apps.documents=(host,{title,icon})=>{
    const root=document.querySelector('#xp-explorer').content.firstElementChild.cloneNode(true);
    const get=s=>root.querySelector(s);
    const folders=get('.ex-documents'),projects=get('.ex-studies');
    const back=get('.ex-back'),forward=get('.ex-forward'),list=get('.ex-list');
    // The article titles, routes and short descriptions all come from projects.js.
    for(const item of studies){
      const link=document.createElement('a'),name=document.createElement('span'),label=document.createElement('small');
      label.textContent=item.label;
      name.append(item.title,label);
      link.href='#'+item.id;
      link.append(icon('about'),name);
      projects.append(link);
    }
    for(const entry of root.querySelectorAll('.ex-documents>*,.ex-page nav div>*')){
      const type=entry.dataset.xp || (entry.hash==='#about'?'about':'documents');
      entry.prepend(icon(type));
    }
    function browse(work,focus=true){
      const folder=work?'My Projects':'My Documents';
      title(folder);
      get('.ex-address output').textContent=work?'My Documents\\My Projects':folder;
      folders.hidden=work;
      projects.hidden=!work;
      back.disabled=!work;
      forward.disabled=work;
      get('.ex-home').disabled=!work;
      const visible=work?projects:folders;
      get('.ex-status').textContent=visible.childElementCount+' objects';
      get('.ex-files').scrollTop=0;
      if(focus)visible.firstElementChild.focus({preventScroll:true});
    }
    back.onclick=get('.ex-home').onclick=()=>browse(false);
    forward.onclick=get('.ex-projects').onclick=()=>browse(true);
    list.onclick=()=>list.setAttribute('aria-pressed',String(root.classList.toggle('ex-compact')));
    host.append(root);
    browse(false,false);
  };

  apps.cmd = host => {
    const box = document.createElement('div');
    box.className = 'xp-cmd';
    box.innerHTML = '<div class="cmd-head" aria-hidden="true"><span>Try:</span>' +
      ['help', 'projects', 'forgeos', 'echonav', 'nexux', 'whoami', 'cls'].map(c => `<button type="button" data-c="${c}">${c}</button>`).join('') +
      '</div><div class="cmd-log" role="log" aria-live="polite"></div><form class="cmd-form"><span>C:\\Users\\Tamajit&gt;</span><input type="text" autocomplete="off" spellcheck="false" aria-label="Windows XP command input" placeholder="type help"></form>';
    host.append(box);
    const log = box.querySelector('.cmd-log'), form = box.querySelector('.cmd-form'), input = box.querySelector('input');
    const replies = {
      ver: 'Microsoft Windows XP [Version 5.1.2600]\nFirst PC build · 2008 Beetel Cherry / LG 700E',
      whoami: 'tamajit-modak (GitHub Campus Expert · C11, Kotlin, TypeScript, Swift)',
      dir: 'Volume in drive C is LOCAL_DISK\n 14/08/2008  Resume.txt      4 KB\n 18/12/2026  ForgeOS/        C11 allocator\n 18/12/2026  EchoNav/        Kotlin CameraX\n 18/12/2026  N.E.X.U.X/      SQLite game\n 18/12/2026  Extracta/       SwiftUI OCR',
      help: 'Commands: projects, forgeos, echonav, nexux, extracta, resume, whoami, dir, ver, cls, exit',
      projects: studies.map((s, i) => `0${i + 1}  ${s.title.padEnd(10)} ${s.stack} — ${s.question}`).join('\n') + '\nType a project name (e.g. forgeos) to open its case study.'
    };
    const print = (txt, echo = false) => {
      const p = document.createElement('pre');
      if (echo) p.className = 'cmd-echo';
      p.textContent = txt;
      log.append(p);
      log.scrollTop = log.scrollHeight;
    };
    print('Microsoft Windows XP [Version 5.1.2600]\n(C) Copyright 1985-2001 Microsoft Corp.\n\nType "help" or click a shortcut above.');
    function run(raw) {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      print(`C:\\Users\\Tamajit> ${raw}`, true);
      if (cmd === 'cls') { log.replaceChildren(); return; }
      if (cmd === 'exit') { host.closest('dialog')?.querySelector('.desk-quit')?.click(); return; }
      if (cmd === 'resume') { host.closest('dialog')?.querySelector('[data-xp="resume"]')?.click(); return; }
      const study = studies.find(s => s.id === cmd || (cmd === 'nexus' && s.id === 'nexux'));
      if (study) {
        print(`Opening ${study.title} case study (#${study.id})...`);
        location.hash = '#' + study.id;
        return;
      }
      print(replies[cmd] || `'${cmd}' is not recognized as an internal or external command.\nTry: help, projects, dir, whoami, resume, cls`);
    }
    form.onsubmit = e => { e.preventDefault(); run(input.value); input.value = ''; };
    box.querySelectorAll('.cmd-head button').forEach(b => b.onclick = () => { run(b.dataset.c); input.focus(); });
  };
  apps.recycle = host => {
    const items = [
      ['first-layout-broken.css', '2008 / Desktop', 'body { overflow-x: scroll; } /* before mobile breakpoints existed */'],
      ['old-hero-copy.txt', '12 KB · Draft', 'Welcome to my futuristic WebGL metaverse portfolio (thankfully deleted).'],
      ['unused-wallet-mesh.tmp', '410 KB · Retired', 'Removed in Phase 8 so the Sony Walkman gets its proper spot on the tray.']
    ];
    const box = document.createElement('div');
    box.className = 'xp-recycle-bin';
    box.innerHTML = '<div class="bin-note">Items moved here during portfolio cleanup:</div><ul class="bin-list">' +
      items.map(([n, m, b], i) => `<li><div><strong>${n}</strong><small>${m}</small><p>${b}</p></div><button type="button" data-i="${i}">Restore</button></li>`).join('') +
      '</ul><output class="bin-toast" role="status"></output>';
    host.append(box);
    const toast = box.querySelector('.bin-toast');
    box.querySelectorAll('button').forEach(b => b.onclick = () => {
      const [name] = items[Number(b.dataset.i)];
      window.pcAudio?.click();
      toast.textContent = `Refused to restore ${name} — honestly, leave v1 in the bin.`;
    });
  };
  window.desktopPrograms=(dialog,controls)=>{
    const win=dialog.querySelector('.desk-window'),host=win.querySelector('.desk-body');
    const title=win.querySelector('#program-title'),resize=win.querySelector('.desk-full');
    const strip=controls.querySelector('.desk-tasks'),quit=win.querySelector('.desk-quit');
    const caption=win.querySelector('.desk-caption');
    const names={documents:'My Documents',paint:'Paint',resume:'Resume.txt',mines:'Minesweeper',solitaire:'Solitaire',cmd:'Command Prompt',recycle:'Recycle Bin'};
    const sessions=new Map();
    let selected='',drag;
    const current=()=>sessions.get(selected);
    function icon(key){
      const selector=key==='about'?'[href="#about"]':key==='music'?'.xp-tray svg':key==='cmd'?'[data-xp="cmd"]':key==='recycle'?'[data-xp="recycle"]':'[data-xp="'+key+'"]';
      const item=controls.querySelector(selector) || dialog.querySelector(selector);
      return (key==='music'?item:item?.querySelector('svg'))?.cloneNode(true) || document.createElementNS('http://www.w3.org/2000/svg','svg');
    }
    function updateTask(session,active){
      const action=active?'Minimize ':'Restore ';
      session.button.title=action+session.title;
      session.button.setAttribute('aria-label',session.button.title);
      session.button.setAttribute('aria-pressed',String(active));
    }
    function updateTitle(session,value){
      session.title=value;
      const label=document.createElement('span');
      label.textContent=value;
      session.button.replaceChildren(icon(session.key),label);
      title.replaceChildren(icon(session.key),session.key==='paint'?'Untitled - '+value:value+(session.key==='resume'?' - Notepad':''));
      updateTask(session,true);
    }
    function create(key){
      const button=document.createElement('button');
      button.type='button';
      button.className='desk-task';
      button.dataset.xp='restore';
      button.dataset.task=key;
      strip.append(button);
      const session={key,button,title:names[key],x:0,y:0,full:false};
      sessions.set(key,session);
      return session;
    }
    function hide(){
      if(win.hidden)return;
      const session=current();
      // Minesweeper saves its board and stops its clock during unmount. Other
      // apps can retain their exact view, selection and scroll position.
      session.scroll=[host.scrollLeft,host.scrollTop];
      if(selected==='mines'){
        session.cleanup?.();session.cleanup=null;
      }else session.view=host.firstElementChild;
      host.replaceChildren();
      win.hidden=true;
      drag=null;
      delete dialog.dataset.program;
      updateTask(session,false);
    }
    function close(key=selected){
      const session=sessions.get(key);
      if(!session)return;
      if(key===selected){hide();selected=''}
      session.cleanup?.();
      session.button.remove();
      sessions.delete(key);
    }
    function place(){
      const session=current();
      if(!session || win.hidden)return;
      const pane=win.parentElement;
      const dx=Math.max(0,(pane.clientWidth-win.offsetWidth)/2);
      const dy=Math.max(0,(pane.clientHeight-controls.querySelector('.xp-taskbar').offsetHeight-win.offsetHeight)/2);
      const limit=(value,max)=>Math.max(-max,Math.min(value,max));
      const x=session.full?0:limit(session.x,dx),y=session.full?0:limit(session.y,dy);
      win.style.transform='translate('+Math.trunc(x)+'px,'+Math.trunc(y)+'px)';
      if(!session.full){session.x=x;session.y=y}
    }
    function setSize(full){
      current().full=full;
      win.classList.toggle('maximized',full);
      resize.title=full?'Restore':'Maximize';
      resize.setAttribute('aria-label',resize.title+' program');
      resize.textContent=full?'❐':'□';
      place();
    }
    resize.onclick=()=>setSize(!current().full);
    caption.ondblclick=e=>{
      if(!e.target.closest('button') && resize.offsetWidth)resize.click();
    };
    caption.onpointerdown=e=>{
      if(!e.isPrimary || e.button || e.target.closest('button') || !resize.offsetWidth || current().full)return;
      drag={pointer:e.pointerId,x:e.clientX-current().x,y:e.clientY-current().y};
      caption.setPointerCapture(e.pointerId);
    };
    caption.onpointermove=e=>{
      if(drag?.pointer!==e.pointerId)return;
      current().x=e.clientX-drag.x;
      current().y=e.clientY-drag.y;
      place();
    };
    caption.onlostpointercapture=()=>{drag=null};
    if('ResizeObserver' in window)new ResizeObserver(place).observe(win.parentElement);
    return {
      supported:key=>Object.hasOwn(names,key)&&typeof apps[key]==='function',
      get visible(){return !win.hidden},
      get selected(){return selected},
      hide,close,
      closeAll(){for(const key of sessions.keys())close(key)},
      open(key){
        if(!win.hidden && key===selected){quit.focus({preventScroll:true});return}
        hide();
        selected=key;
        const session=sessions.get(key)||create(key);
        dialog.dataset.program=key;
        win.hidden=false;
        setSize(session.full);
        const label=value=>updateTitle(session,value);
        label(session.title);
        if(session.view)host.append(session.view);
        else session.cleanup=apps[key](host,{title:label,icon});
        [host.scrollLeft,host.scrollTop]=session.scroll||[0,0];
        quit.focus({preventScroll:true});
      }
    };
  };
})();
