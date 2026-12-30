import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('case-demos.js',import.meta.url),'utf8');

// Exercise the handlers themselves, with an explicit clock and no browser or network.
function example(index) {
  const controls = new Map();
  const timers = new Set();
  let now = 0;
  const node = () => ({
    style:{}, dataset:{}, attributes:{}, children:[],
    classList:{add(){},toggle(name,on){this[name] = on}},
    setAttribute(name,value){this.attributes[name] = value},
    matches(){return false},
    append(child){this.children.push(child)},
    replaceChildren(...children){this.children = children},
    querySelector(selector){
      if (!controls.has(selector)) controls.set(selector,node());
      return controls.get(selector);
    }
  });
  const host = node();
  const context = {
    window:{}, document:{createElement:node}, Date:{now:()=>now},
    setInterval(fn){timers.add(fn); return fn},
    clearInterval(fn){timers.delete(fn)}
  };
  runInNewContext(source,context,{filename:'case-demos.js'});
  const mount = i => {
    controls.clear();
    return context.window.mountDemo(host,i);
  };
  const dispose = mount(index);
  const get = selector => {
    assert.ok(controls.has(selector),'Missing control '+selector);
    return controls.get(selector);
  };
  const click = selector => {
    const button = get(selector);
    assert.ok(!button.disabled,'Disabled control '+selector);
    return button.onclick();
  };
  function set(selector,value) {
    const control = get(selector);
    if(typeof value === 'boolean') control.checked = value;
    else control.value = String(value);
    (control.oninput || control.onchange)();
  }
  function advance(seconds) {
    now += seconds*1000;
    timers.forEach(fn => fn());
  }
  return {host,get,click,set,advance,timers,mount,dispose,window:context.window,
    read:selector=>get(selector).textContent, reset:()=>click('.cd-reset')};
}

test('ForgeOS distinguishes fragmentation from exhaustion, coalesces neighbours and splits the result',()=>{
  const {get,read,click,reset} = example(0);
  const eight = '[data-size="8"]';
  const sizes = selector => get(selector).children.map(node => node.style.flexGrow);
  click(eight);
  assert.match(read('.cd-note strong'),/fragmented/);
  assert.match(read('.cd-command span'),/NULL/);
  assert.deepEqual(sizes('.cd-heap'),[4,4,4,4]);
  get('.cd-heap').children[1].onclick();
  assert.deepEqual(sizes('.cd-heap'),[12,4]);
  click(eight);
  assert.match(read('.cd-command span'),/offset 0/);
  assert.deepEqual(sizes('.cd-heap'),[8,4,4]);
  assert.deepEqual(sizes('.cd-free'),sizes('.cd-heap'));
  click(eight);
  assert.match(read('.cd-note strong'),/Too little space/);
  click('[data-size="4"]');
  assert.equal(read('.cd-search'),'Empty');
  reset();
  assert.deepEqual(sizes('.cd-heap'),[4,4,4,4]);
  assert.equal(read('.cd-search'),'Search offsets 0 → 8');
});

test('ForgeOS searches the free list in insertion order, independently of physical address',()=>{
  const {get,read,click} = example(0);
  const four = '[data-size="4"]';
  click(four);
  click(four);
  get('.cd-heap').children[0].onclick();
  get('.cd-heap').children[2].onclick();
  assert.equal(read('.cd-search'),'Search offsets 8 → 0');
  click(four);
  assert.match(read('.cd-command span'),/offset 8/);
  assert.equal(read('.cd-search'),'Search offsets 0');
});

test('EchoNav separates the 3 s cooldown and the strictly greater than 10 s repeat rule',async()=>{
  const {set,get,read,click,reset} = example(1);
  set('select','nearby');
  set('input',2.5);
  assert.equal(read('.cd-filter'),'Stay quiet');
  assert.equal(read('.cd-test'),'Cue on change');
  assert.match(read('.cd-transcript'),/One tone/);
  set('input',3);
  assert.equal(read('.cd-filter'),'Send cue');
  assert.match(read('.cd-transcript'),/Two tones.*nearby/);
  set('select','ahead');
  set('input',10);
  assert.equal(read('.cd-filter'),'Stay quiet');
  set('input',10.5);
  assert.equal(read('.cd-filter'),'Send cue');
  await click('.cd-sound');
  assert.equal(get('.cd-audio-status').hidden,false);
  assert.match(read('.cd-audio-status'),/transcript/);
  reset();
  assert.equal(get('.cd-audio-status').hidden,true);
  assert.equal(get('input').value,'1');
  assert.equal(read('.cd-category'),'Person very close');
});

test('EchoNav starts audio only on request and cancels pending playback on dismissal',async()=>{
  const app = example(1);
  let finish,opened=0,closed=0;
  app.window.AudioContext = class {
    constructor(){opened++}
    resume(){return new Promise(resolve=>{finish=resolve})}
    async close(){closed++}
  };
  app.set('input',3);
  assert.equal(opened,0);
  const pending = app.click('.cd-sound');
  assert.equal(opened,1);
  app.dispose();
  finish();
  await pending;
  assert.equal(closed,1);
  assert.equal(app.host.children.length,0);
});

test('N.E.X.U.X recovers an offline pause, adds only paused time and keeps a single accepted start',()=>{
  const {get,read,click,advance,timers,reset} = example(2);
  click('.cd-fill');
  click('.cd-fill');
  click('.cd-skip');
  assert.equal(read('.cd-team'),'Offline');
  assert.equal(read('.cd-server'),'14:30');
  assert.equal(read('.cd-player'),'--:--');
  click('.cd-pause');
  advance(10);
  click('.cd-fill');
  assert.equal(read('.cd-team'),'Paused');
  assert.equal(read('.cd-player'),'14:30');
  assert.equal(get('.cd-fill').disabled,true);
  click('.cd-skip');
  assert.equal(read('.cd-end'),'14:15:00');
  click('.cd-pause');
  assert.equal(read('.cd-original'),'14:15:00');
  assert.equal(read('.cd-end'),'14:15:40');
  advance(2);
  assert.equal(read('.cd-server'),'14:28');
  assert.equal(read('.cd-player'),read('.cd-server'));
  assert.equal(read('.cd-count'),'1 start');
  assert.ok(get('.cd-trace ol').children.some(row=>row.textContent.includes('40 s')));
  reset();
  assert.equal(timers.size,0);
  assert.equal(read('.cd-count'),'0 starts');
  assert.equal(get('.cd-trace ol').children.length,1);
});

test('N.E.X.U.X expires at the deadline and clears timers on round change and case replacement',()=>{
  const {read,click,timers,advance,mount,dispose,host} = example(2);
  click('.cd-fill');
  click('[data-round="1"]');
  assert.equal(timers.size,0);
  assert.equal(read('.cd-server'),'25:00');
  click('.cd-fill');
  click('.cd-fill');
  click('.cd-fill');
  advance(1500);
  assert.equal(read('.cd-server'),'00:00');
  assert.equal(read('.cd-team'),'Ended');
  assert.equal(timers.size,0);
  click('[data-round="2"]');
  assert.equal(read('.cd-server'),'35:00');
  click('.cd-fill');
  assert.equal(timers.size,1);
  const stop = mount(3);
  assert.equal(timers.size,0);
  dispose();
  assert.equal(host.children.length,1);
  stop();
  assert.equal(host.children.length,0);
});

test('Extracta checks both confidence boundaries, date or action text, category and layer reset',()=>{
  const {set,read,click,get,reset} = example(3);
  const decision = () => read('.cd-decision');
  click('[data-score="71"]');
  assert.equal(decision(),'Flag for review');
  for (const amount of [72,75,77]) {
    set('[type="range"]',amount);
    assert.equal(decision(),'Save only');
  }
  click('[data-score="78"]');
  assert.equal(decision(),'Suggest task');
  assert.equal(read('.cd-ocr'),'0.81 × 70%');
  assert.equal(read('.cd-class'),'0.71 × 30%');
  set('[type="text"]','History notes');
  assert.equal(decision(),'Save only');
  set('[type="checkbox"]',true);
  assert.equal(decision(),'Suggest task');
  set('select','Study Notes');
  assert.equal(decision(),'Save only');
  set('select','Deadlines');
  set('[type="checkbox"]',false);
  set('[type="text"]','Essay DUE soon');
  assert.equal(decision(),'Suggest task');
  set('select','General');
  set('[type="range"]',100);
  assert.equal(decision(),'Flag for review');
  click('.cd-align');
  assert.equal(get('.cd-layers').classList['cd-aligned'],true);
  reset();
  assert.equal(get('.cd-align').attributes['aria-pressed'],'false');
  assert.equal(get('[type="range"]').value,'75');
  assert.equal(get('select').value,'Assignments');
  assert.equal(decision(),'Save only');
});
