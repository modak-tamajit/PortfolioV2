import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL(file,import.meta.url),'utf8');
const html = read('template.html');
const js = read('community.js');

function setup(){
  const fields = new Map();
  let focus = null;
  const download = {};
  function make(){
    return {
      dataset: {}, attributes: {},
      classList: {toggle(name,on){this[name]=on}},
      addEventListener(type,fn){this[type]=fn},
      setAttribute(key,value){this.attributes[key]=value},
      focus(){focus=this},
      querySelector(){return this},
      scrollIntoView(){}
    };
  }
  const get = selector => {
    if(!fields.has(selector))fields.set(selector,make());
    return fields.get(selector);
  };
  const votes = ['yes','no'].map(vote=>Object.assign(make(),{dataset:{vote}}));
  const notes = Array.from({length:5},make);
  notes[0].open=true;
  const points = notes.map(make);
  const paths = notes.map(make);
  const selectors = {
    '[data-vote]':votes,
    '.dr-list details':notes,
    '.dr-map button':points,
    '.dr-branches > g:first-child path':paths,
    '.dr-guide li':Array.from(html.matchAll(/<li>(.*?)<\/li>/g),([,text])=>({textContent:text.replace(/<[^>]+>/g,'')}))
  };
  const section = {querySelector:get,querySelectorAll:selector=>selectors[selector]};
  const document = {querySelector:()=>section, createElement:()=>({click(){Object.assign(download,this)}})};
  runInNewContext(js,{document});
  return {get,points,paths,notes,votes,focus:()=>focus,download};
}

test('each prediction gives feedback, only the push changes GitHub, swapping and resetting work',()=>{
  for(let combination=0; combination<8; combination++){
    const {get,votes,focus}=setup();
    const next = get('#proceed');
    const step = ()=>get('.dr-workshop').dataset.step;
    const remote = ()=>get('#dr-right-state').textContent;
    assert.equal(step(),'0');
    for(let i=0;i<3;i++){
      const yes = Boolean(combination & (1<<i));
      assert.equal(next.hidden,true);
      votes[yes ? 0 : 1].click();
      assert.equal(step(),String(i+1));
      assert.equal(get('#dr-explain').textContent.startsWith('You called it.'),yes===(i===2));
      assert.equal(remote(),i===2?'Updated file':'Original file');
      assert.equal(focus(),next);
      next.click();
      if(i<2)assert.equal(focus(),votes[0]);
    }
    assert.equal(get('#dr-driver').textContent,'Your laptop');
    assert.equal(step(),'0');
    for(const [i,label] of ['Edit file','Commit locally','Push to GitHub'].entries()){
      assert.equal(get('#proceed span').textContent,label);
      next.click();
      assert.equal(step(),String(i+1));
      assert.equal(remote(),i===2?'Updated file':'Original file');
    }
    assert.equal(get('#proceed span').textContent,'Swap roles');
    get('.reset-git').click();
    assert.equal(step(),'0');
    assert.equal(get('#dr-driver').textContent,'My laptop');
    assert.equal(remote(),'Original file');
    assert.equal(get('.reset-git').disabled,true);
  }
});

test('community branches match five disclosures and synchronise both directions',()=>{
  const {points,notes,paths,focus}=setup();
  const targets = Array.from(html.matchAll(/aria-controls="([^"]+)"/g),m=>m[1]);
  assert.equal(targets.length,5);
  assert.deepEqual(targets,Array.from(html.matchAll(/<details id="([^"]+)"/g),m=>m[1]));
  assert.equal((html.match(/<details id="dr-[^"]+"[^>]*>[^]+?<a href="https:\/\//g)||[]).length,5);
  for(let i=0;i<5;i++){
    points[i].click();
    assert.equal(focus(),notes[i]);
    assert.equal(notes[i].open,true);
    assert.equal(notes.filter(note=>note.open).length,1);
    assert.equal(paths[i].classList['dr-marked'],true);
    assert.equal(points[i].attributes['aria-pressed'],'true');
    notes[i].open=false;
    notes[i].toggle();
    assert.equal(points[i].attributes['aria-pressed'],'false');
    assert.equal(paths[i].classList['dr-marked'],false);
  }
  notes[1].open=true;
  notes[1].toggle();
  assert.equal(points[1].attributes['aria-pressed'],'true');
});

test('offline facilitator guide uses the visible public instructions',()=>{
  const {get,download}=setup();
  get('.dr-guide button').click();
  assert.equal(download.download,'First-push-workshop.txt');
  const guide = decodeURIComponent(download.href);
  assert.match(guide,/1\. Pair up\./);
  assert.match(guide,/5\. Pass the keyboard\./);
  assert.doesNotMatch(guide,/<[^>]+>/);
  assert.match(html,/class="dr-static"/);
  assert.match(html,/class="dr-prompt" hidden/);
});
