import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const html=read('template.html');
const js=read('community.js');

function setup(){
  let focused;
  const download={};
  function make(){
    return {
      dataset:{},attributes:{},childNodes:[],
      classList:{toggle(name,on){this[name]=on},add(name){this[name]=true}},
      addEventListener(type,fn){this[type]=fn},
      setAttribute(key,value){this.attributes[key]=value},
      removeAttribute(key){delete this.attributes[key]},
      hasAttribute(key){return key in this.attributes},
      focus(){focused=this},
      append(...nodes){this.childNodes.push(...nodes)},
      getBoundingClientRect(){return {top:140,bottom:210}},
      scrollIntoView(){}
    };
  }
  const fields=new Map();
  function get(selector){
    if(!fields.has(selector))fields.set(selector,make());
    return fields.get(selector);
  }
  const input=get('#dr-message');
  input.defaultValue=input.value=html.match(/id="dr-message"[^>]+value="([^"]+)"/)[1];
  const votes=['yes','no'].map(vote=>Object.assign(make(),{dataset:{vote}}));
  const headings=Array.from(html.matchAll(/<h4 id="(dr-[^"]+)-title">/g),()=>make());
  const entries=Array.from(html.matchAll(/<div id="(dr-[^"]+)" role="region"/g),([,id])=>Object.assign(make(),{id}));
  const steps=Array.from({length:3},make);
  const items={
    '[data-vote]':votes,
    '.dr-progress li':steps,
    '.dr-list h4':headings,
    '.dr-list [role="region"]':entries,
    '.dr-guide li':Array.from(html.matchAll(/<li><strong>(.*?)<\/li>/g),([,text])=>({textContent:text.replace(/<[^>]+>/g,'')}))
  };
  const section={querySelector:get,querySelectorAll:selector=>items[selector]};
  const phone=make();
  phone.matches=false;
  const document={
    querySelector:selector=>selector==='#community'?section:null,
    createElement:name=>name==='a'?{click(){Object.assign(download,this)}}:make()
  };
  runInNewContext(js,{document,window:{innerHeight:768,matchMedia:()=>phone}});
  const next=get('.dr-advance'),back=get('.dr-back'),reset=get('.reset-git');
  return {get,input,votes,steps,next,back,reset,entries,controls:headings.map(h=>h.childNodes[0]),phone,
    focus:()=>focused,download,step:()=>Number(get('.dr-workshop').dataset.step)};
}

test('the visitor’s actual line stays local until push and can be edited on Back',()=>{
  const {get,input,steps,next,back,reset,step}=setup();
  assert.ok(reset.disabled);
  assert.equal(step(),0);
  input.value='  Hello, West Bengal!  ';
  input.input();
  assert.equal(reset.disabled,false);
  next.click();
  assert.equal(step(),1);
  assert.equal(get('#dr-saved').textContent,'Hello, West Bengal!');
  assert.equal(get('#dr-signature').textContent,'');
  back.click();
  assert.ok(!input.hidden);
  input.value='<b>Hi</b> & नमस्ते';
  next.click();
  next.click();
  assert.equal(get('#dr-left-state').textContent,'1 commit ahead');
  assert.match(get('#dr-command').textContent,/git add README.md\ngit commit/);
  assert.equal(get('#dr-commit').textContent,'Start guestbook');
  assert.equal(get('#dr-signature').textContent,'');
  assert.equal(steps[2].attributes['aria-current'],'step');
  next.click();
  assert.equal(get('#dr-commit').textContent,'Sign guestbook');
  assert.equal(get('#dr-signature').textContent,input.value);
  assert.equal(get('.dr-remote ul').hidden,false);
  assert.equal(get('#dr-reply').hidden,true);
  assert.ok(steps.every(item=>item.classList['dr-done']));
  assert.doesNotMatch(js,/innerHTML|fetch\(|localStorage|sessionStorage|sendBeacon/);
  reset.click();
  assert.equal(step(),0);
  assert.equal(input.value,input.defaultValue);
  assert.ok(reset.disabled);
});

test('empty lines are rejected and keyboard save works without sending data',()=>{
  for(const key of [{key:'Enter'},{key:'s',ctrlKey:true},{key:'S',metaKey:true}]){
    const {input,step,get,focus,next}=setup();
    input.value='    ';
    next.click();
    assert.equal(input.attributes['aria-invalid'],'true');
    assert.equal(focus(),input);
    assert.equal(step(),0);
    input.value='Good to be here.';
    input.input();
    assert.ok(!input.hasAttribute('aria-invalid'));
    input.keydown({...key,isComposing:true});
    assert.equal(step(),0);
    let prevented=false;
    input.keydown({...key,preventDefault(){prevented=true}});
    assert.ok(prevented);
    assert.equal(step(),1);
    assert.equal(focus(),next);
    assert.equal(get('#dr-saved').textContent,input.value);
  }
});

test('all prediction sequences preserve the first message and reveal the reply only after push',()=>{
  for(let combination=0;combination<8;combination++){
    const {get,votes,focus,next,input,back,step}=setup();
    input.value='See you at the meetup!';
    for(let i=0;i<3;i++)next.click();
    assert.equal(get('.dr-advance span').textContent,'Swap roles');
    next.click();
    assert.equal(step(),0);
    assert.equal(get('#dr-driver').textContent,'My laptop');
    assert.equal(get('#dr-original span').textContent,input.value);
    assert.equal(get('#dr-signature').textContent,input.value);
    assert.equal(focus(),votes[0]);
    back.click();
    assert.equal(step(),3);
    next.click();
    for(let i=0;i<3;i++){
      const yes=Boolean(combination & (1<<i));
      assert.ok(next.hidden);
      votes[yes?0:1].click();
      assert.equal(step(),i+1);
      assert.equal(get('#dr-explain').textContent.startsWith('You called it.'),yes===(i===2));
      assert.equal(get('#dr-reply').hidden,i!==2);
      assert.equal(get('#dr-commit').textContent,i===2?'Reply to visitor':'Sign guestbook');
      assert.equal(focus(),i<2?votes[0]:next);
    }
    assert.equal(get('#dr-reply').textContent,get('#dr-saved').textContent);
    back.click();
    assert.equal(get('#dr-reply').textContent,'');
    votes[0].click();
    next.click();
    assert.equal(step(),0);
    assert.equal(get('#dr-driver').textContent,'Your laptop');
    assert.equal(get('#dr-signature').textContent,'');
  }
});

test('five first-person entries and their direct references are readable without scripting',()=>{
  const notes=Array.from(html.matchAll(/<h4 id="(dr-[^"]+)-title"><small>\d\d<\/small>(.*?)<\/h4>\s*<div id="\1" role="region" aria-labelledby="\1-title">([^]*?)<\/div>/g));
  assert.deepEqual(notes.map(m=>m[2]),['GitHub Campus Expert','Open Source Connect India','PU DAO Meetups','Learning Swift Together','Windows Setup Guide']);
  notes.forEach(([,id,title,body])=>{
    assert.match(body,/<a href="https:\/\//,title);
    assert.match(body,/\b(I|My)\b/,id);
  });
  assert.match(notes[3][3],/around 100 students/);
  assert.match(notes[3][3],/PathPilot repository/);
  assert.match(notes[3][3],/University announcement/);
  assert.match(html,/class="dr-static"/);
  assert.match(html,/class="dr-prompt" hidden/);
});

test('the note index, mobile disclosure and arrow navigation stay in sync',()=>{
  const {entries,controls,phone,focus}=setup();
  assert.equal(controls.length,5);
  // Item 0 starts open; clicking it collapses it.
  controls[0].click();
  assert.ok(entries.every(entry=>entry.hidden));
  controls.forEach((button,i)=>{
    assert.equal(button.attributes['aria-controls'],entries[i].id);
    button.click();
    assert.equal(entries.filter(note=>!note.hidden).length,1);
    assert.ok(!entries[i].hidden);
    assert.equal(button.attributes['aria-expanded'],'true');
    button.keydown({key:'ArrowDown',preventDefault(){}});
    assert.equal(focus(),controls[(i+1)%5]);
  });
  phone.matches=true;
  controls[4].click();
  assert.ok(entries.every(entry=>entry.hidden));
  phone.matches=false;
  phone.change();
  assert.equal(entries[4].hidden,false);
});

test('the downloadable guide follows the five visible facilitator steps',()=>{
  const {get,download}=setup();
  get('.dr-guide button').click();
  assert.equal(download.download,'First-push-workshop.txt');
  const guide=decodeURIComponent(download.href);
  assert.match(guide,/1\. Pair up\./);
  assert.match(guide,/git push origin main/);
  assert.match(guide,/5\. Pass the keyboard\./);
  assert.doesNotMatch(guide,/<[^>]+>/);
});
