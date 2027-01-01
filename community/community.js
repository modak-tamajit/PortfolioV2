(() => {
  'use strict';
  const section=document.querySelector('#community');
  if(!section)return;
  const get=selector=>section.querySelector(selector);
  const all=selector=>Array.from(section.querySelectorAll(selector));

  // The first player signs a local guestbook. The second player starts from
  // that shared commit and adds a reply while the visitor watches GitHub.
  const input=get('#dr-message'),saved=get('#dr-saved');
  const guestbook=get('.dr-remote ul'),signature=get('#dr-signature'),reply=get('#dr-reply');
  const actions=all('[data-vote]'),progress=all('.dr-progress li');
  const next=get('.dr-advance'),reset=get('.reset-git'),back=get('.dr-back');
  const question=get('#dr-question'),explanation=get('#dr-explain');
  const answer='Glad you’re here. Let’s build something together!';
  const writer=[
    ['Leave me a line in README.md.', 'Edit the greeting or keep this one. This exercise stays on your device.', 'Save file'],
    ['I can’t see your edit yet.', 'It’s saved on your laptop. Stage the file and record a local snapshot in Git.', 'Commit locally'],
    ['Your branch is one commit ahead.', 'I still see the original guestbook. Push your commit to the shared branch.', 'Push to GitHub'],
    ['I can read your line now.', 'My browser shows your commit on GitHub. Swap roles and see if you can predict when my reply arrives.', 'Swap roles']
  ];
  const reader=[
    'If I save my reply, will you see it on GitHub?',
    'What if I commit it on my laptop?',
    'What if I push and you refresh the page?',
    'You can read my reply now.'
  ];
  const outcomes=[
    'Saving updates the file on my laptop. Your browser still shows your original line.',
    'The commit lives on my laptop. Our shared branch hasn’t changed.',
    'The reply is on GitHub. To update your local copy too, pull the new commit.'
  ];
  const predictions=[];
  let observing=false,step=0;

  function render(){
    const done=step===3;
    const showInput=!observing&&step===0;
    const predicting=observing&&!done;
    const commit=observing?'Reply to visitor':'Sign guestbook';
    const previous=observing?'Sign guestbook':'Start guestbook';
    const message=input.value.trim();
    get('.dr-workshop').dataset.step=String(step);
    get('#dr-driver').textContent=observing?'My laptop':'Your laptop';
    get('#dr-reader').textContent=observing?'Your view on GitHub':'My view on GitHub';
    progress.forEach((item,i)=>{
      item.classList.toggle('dr-done',i<step);
      if(i===step)item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    });
    input.hidden=!showInput;
    saved.hidden=showInput;
    saved.textContent=observing?answer:message;
    get('#dr-original').hidden=!observing;
    get('#dr-original span').textContent=observing?message:'';
    get('#dr-left-state').textContent=['Unsaved edit','Modified','1 commit ahead','Up to date'][step];
    get('#dr-command').textContent=[
      observing?'Editing README.md':'Enter to save',
      'Saved to the working tree',
      'git add README.md\ngit commit -m "'+commit+'"',
      'git push origin main'
    ][step];

    // Never copy an edit into the shared preview until its push succeeds.
    const published=done||observing;
    guestbook.hidden=!published;
    signature.textContent=published?message:'';
    reply.hidden=!observing||!done;
    reply.textContent=reply.hidden?'':answer;
    get('#dr-commit').textContent=done?commit:previous;
    get('#dr-right-state').textContent=done?'Updated':'Unchanged';

    if(observing){
      question.textContent=reader[step];
      explanation.textContent=step===0?'I’ve opened your version on my laptop. Watch the shared branch and predict each change.':
        (predictions[step-1]===done?'You called it. ':'Here’s what happened. ')+outcomes[step-1];
    }else{
      question.textContent=writer[step][0];
      explanation.textContent=writer[step][1];
    }
    for(const button of actions)button.hidden=!predicting;
    next.hidden=predicting;
    get('.dr-advance span').textContent=observing?'Play again':writer[step][2];
    back.hidden=!step&&!observing;
    reset.disabled=!observing&&!step&&input.value===input.defaultValue;
  }

  function update(){
    render();
    const target=next.hidden?actions[0]:next;
    target.focus({preventScroll:true});
  }

  function restart(){
    input.value=input.defaultValue;
    input.removeAttribute('aria-invalid');
    predictions.length=0;
    observing=false;
    step=0;
    update();
  }

  function advance(){
    if(step===3){
      if(observing){restart();return}
      observing=true;
      step=0;
    }else{
      if(observing)return;
      if(step===0&&!input.value.trim()){
        input.setAttribute('aria-invalid','true');
        explanation.textContent='Add a short greeting before you save.';
        reset.disabled=false;
        input.focus();
        return;
      }
      step++;
    }
    update();
  }

  input.addEventListener('input',()=>{
    reset.disabled=input.value===input.defaultValue;
    if(input.hasAttribute('aria-invalid')&&input.value.trim()){
      input.removeAttribute('aria-invalid');
      explanation.textContent=writer[0][1];
    }
  });
  input.addEventListener('keydown',event=>{
    if(event.isComposing||event.repeat)return;
    if(event.key==='Enter'||((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='s')){
      event.preventDefault();
      advance();
    }
  });
  next.addEventListener('click',advance);
  actions.forEach(button=>button.addEventListener('click',()=>{
    if(!observing||step===3)return;
    predictions.push(button.dataset.vote==='yes');
    step++;
    update();
  }));
  back.addEventListener('click',()=>{
    if(step){
      if(observing)predictions.pop();
      step--;
    }else if(observing){
      observing=false;
      step=3;
    }
    update();
  });
  reset.addEventListener('click',restart);
  render();
  get('.dr-static').hidden=true;
  get('.dr-prompt').hidden=false;

  const download=get('.dr-guide button');
  download.addEventListener('click',()=>{
    const lines=all('.dr-guide li').map((item,i)=>(i+1)+'. '+item.textContent.trim());
    const guide=['First push · A paired Git exercise','Tamajit Modak',...lines].join('\r\n\r\n');
    const link=document.createElement('a');
    link.download='First-push-workshop.txt';
    link.href='data:text/plain;charset=utf-8,'+encodeURIComponent(guide);
    link.click();
  });
  download.hidden=false;

  // A single reading order serves both the printed index and phone layout.
  // Keep every entry visible if scripting is unavailable.
  const list=get('.dr-list');
  const entries=all('.dr-list [role="region"]');
  const headings=all('.dr-list h4');
  const phone=window.matchMedia('(max-width:880px)');
  let current=0;
  const controls=headings.map((heading,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-controls',entries[i].id);
    button.append(...heading.childNodes);
    heading.append(button);
    button.addEventListener('click',()=>{
      const collapse=!entries[i].hidden;
      current=i;
      choose(collapse?-1:i);
      // Opening a note can collapse a long one above the current control.
      const rect=button.getBoundingClientRect();
      const bar=document.querySelector('#bar');
      if(rect.top<(bar?.offsetHeight||0)||rect.bottom>window.innerHeight){
        button.scrollIntoView({block:'start',behavior:'instant'});
      }
    });
    button.addEventListener('keydown',event=>{
      const count=entries.length;
      const positions={ArrowUp:(i+count-1)%count,ArrowDown:(i+1)%count,Home:0,End:count-1};
      if(!Object.hasOwn(positions,event.key))return;
      event.preventDefault();
      controls[positions[event.key]].focus();
    });
    return button;
  });
  const map=get('.dr-map');
  const keycap=get('.dr-keycap');
  const points=Array.from(section.querySelectorAll('.dr-map button[aria-controls]')||[]);
  const paths=section.querySelectorAll('.dr-branches > g:first-of-type path')||[];
  function markMap(selected){
    points.forEach((button,i)=>{
      const active=i===selected;
      button.setAttribute('aria-pressed',String(active));
      paths[i]?.classList.toggle('dr-marked',active);
    });
  }
  function pressKey(){
    const list=map?.classList;
    if(!list||!list.remove)return;
    list.remove('dr-key-down');
    void map.offsetWidth;
    list.add('dr-key-down');
    globalThis.setTimeout?.(()=>list.remove('dr-key-down'),150);
  }
  function selectNote(i,focusControl=false){
    current=i;
    choose(i);
    pressKey();
    if(focusControl)controls[i]?.focus({preventScroll:true});
  }
  points.forEach((button,i)=>{
    button.addEventListener('click',()=>selectNote(i,true));
  });
  keycap?.addEventListener?.('click',()=>{
    const anyOpen=entries.some(e=>!e.hidden);
    selectNote(anyOpen?(current+1)%entries.length:Math.max(0,current));
  });
  document.addEventListener?.('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target?.closest?.('input,textarea,select,[contenteditable],dialog[open]'))return;
    const n=Number(e.key);
    if(n>=1 && n<=entries.length){
      const r=section.getBoundingClientRect?.();
      if(r && (r.bottom<0 || r.top>window.innerHeight))return;
      selectNote(n-1);
    }
  });
  function choose(selected){
    entries.forEach((entry,i)=>{
      entry.hidden=i!==selected;
      controls[i].setAttribute('aria-expanded',String(!entry.hidden));
    });
    markMap(selected);
  }
  if(map)map.hidden=false;
  choose(current);
  phone.addEventListener('change',()=>choose(current));
  list.classList.add('dr-index');
})();
