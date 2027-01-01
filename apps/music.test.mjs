import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('music.js',import.meta.url),'utf8');

function setup({count=2,motion='on',reduced=false,blocked=false}={}){
  const fields=new Map(),tracks=[],timers=[];
  function element(){
    const classes=new Set();
    return {
      attributes:{},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},
      setAttribute(k,v){this.attributes[k]=v},removeAttribute(k){delete this.attributes[k]},
      addEventListener(type,fn){this['on'+type]=fn},
      showModal(){this.open=true},close(){this.open=false;this.onclose()}
    };
  }
  function get(selector){
    if(!fields.has(selector))fields.set(selector,element());
    return fields.get(selector);
  }
  const rows=Array.from({length:count},(_,i)=>({
    ...element(),dataset:{song:'assets/music/'+i+'.mp3'},querySelector:()=>({textContent:'Song '+i})
  }));
  const box=get('#music'),window=element(),times=[element(),element()];
  box.querySelector=get;
  box.querySelectorAll=s=>s==='time'?times:rows;
  class Audio extends EventTarget {
    constructor(){
      super();tracks.push(this);
      Object.assign(this,{paused:true,muted:false,currentTime:0,duration:NaN,readyState:0,starts:[]});
    }
    emit(type){this.dispatchEvent(new Event(type))}
    async play(){
      this.starts.push(this.muted);
      if(blocked)throw Error('Playback blocked');
      this.paused=false;
    }
    pause(){this.paused=true;this.emit('pause')}
    removeAttribute(k){delete this[k]}
    load(){this.unloaded=true}
  }
  runInNewContext(source,{
    window,Audio,document:{querySelector:get,documentElement:{dataset:{motion}}},
    matchMedia:()=>({matches:reduced}),
    setTimeout(fn,ms){const timer={fn,ms};timers.push(timer);return timer},
    clearTimeout(timer){if(timer)timer.cancelled=true}
  });
  window.setupMusic(()=>{});
  return {get,tracks,timers,box,window,rows,times,click:s=>get('.'+s).onclick(),note:()=>get('.wm-note').textContent};
}

test('My Music stays silent until a track is chosen',()=>{
  const {get,click,window,box,rows,tracks}=setup();
  window.openMusicFolder();
  assert.equal(box.open,true);
  assert.equal(tracks.length,0);
  click('wm-close');
  window.openMusicFolder();
  assert.equal(tracks.length,0);
  rows[1].onclick();
  assert.equal(tracks[0].src,rows[1].dataset.song);
  assert.equal(rows[1].attributes['aria-current'],'true');
  assert.equal(get('.wm-current').textContent,'Song 1');
});

test('Walkman inserts silently, rewinds before unmuting and keeps seek and pause in sync',()=>{
  const {get,click,tracks,timers,times,note}=setup();
  click('walkman-hit');
  const [a]=tracks,seek=get('input'),lid=get('.wm-deck');
  assert.deepEqual(a.starts,[true]);
  assert.ok(lid.classList.contains('loading')&&timers[0].ms>0);
  a.duration=183;a.readyState=4;a.emit('loadedmetadata');a.emit('playing');
  a.currentTime=.9;a.emit('timeupdate');
  assert.ok(seek.disabled&&a.muted);
  assert.match(note(),/Loading disc/);
  timers[0].fn();
  assert.equal(a.currentTime,0);
  assert.ok(!a.muted&&!seek.disabled&&!lid.classList.contains('loading'));
  assert.equal(note(),'Playing');
  seek.value='71';seek.oninput();
  assert.equal(a.currentTime,71);
  assert.deepEqual(times.map(t=>t.textContent),['1:11','3:03']);
  assert.equal(seek.attributes['aria-valuetext'],'1:11 of 3:03');
  click('wm-toggle');
  assert.ok(a.paused);
  assert.equal(note(),'Paused');
  click('wm-toggle');a.emit('playing');
  assert.deepEqual(a.starts,[true,false]);
  assert.equal(get('.wm-toggle').attributes['aria-label'],'Pause');
});

test('a switch or close cancels insertion and ignores stale timers and media events',()=>{
  const {click,tracks,timers,note,box}=setup();
  click('walkman-hit');click('wm-next');
  const [a,b]=tracks;
  assert.ok(timers[0].cancelled&&a.paused&&a.unloaded&&!a.src);
  timers[0].fn();a.emit('error');a.emit('ended');
  assert.ok(b.muted);
  assert.match(note(),/Loading disc/);
  click('wm-close');
  assert.ok(timers[1].cancelled&&b.paused&&b.unloaded&&!box.open);
  timers[1].fn();b.emit('ended');
  assert.equal(tracks.length,2);
  assert.deepEqual(b.starts,[true]);
});

test('both motion settings skip insertion, previous wraps, and the last track stops',()=>{
  for(const mode of [{reduced:true},{motion:'off'}]){
    const {click,tracks,timers,note}=setup(mode);
    click('walkman-hit');
    assert.deepEqual(tracks[0].starts,[false]);
    click('wm-prev');
    assert.match(tracks[1].src,/1\.mp3$/);
    tracks[1].emit('ended');
    assert.equal(note(),'End of disc');
    assert.equal(tracks.length,2);
    assert.equal(timers.length,0);
  }
});

test('an unreadable track releases the audio and lets another track play',()=>{
  const {tracks,timers,note,rows,click}=setup();
  click('walkman-hit');
  tracks[0].error={code:4};tracks[0].emit('error');
  assert.ok(timers[0].cancelled&&tracks[0].unloaded);
  assert.match(note(),/read this track/);
  rows[1].onclick();timers.at(-2).fn();
  assert.match(note(),/Loading audio/);
  tracks[1].readyState=4;tracks[1].emit('playing');
  assert.equal(note(),'Playing');
});

test('blocked playback offers a manual retry',async()=>{
  const {click,note}=setup({blocked:true,reduced:true});
  click('walkman-hit');
  await Promise.resolve();
  assert.match(note(),/Press Play/);
});

test('an empty music directory shows instructions and creates no audio',()=>{
  const {get,click,note,tracks}=setup({count:0});
  click('walkman-hit');
  assert.match(note(),/assets\/music/);
  assert.ok(get('.wm-deck-controls').hidden);
  assert.equal(tracks.length,0);
});

test('a very short clip gets its audible pass before automatic advance',()=>{
  const {click,tracks,timers}=setup();
  click('walkman-hit');
  const first=tracks[0];
  first.currentTime=.4;first.paused=true;first.emit('ended');
  assert.equal(tracks.length,1);
  timers[0].fn();
  assert.equal(first.currentTime,0);
  assert.deepEqual(first.starts,[true,false]);
  first.emit('ended');
  assert.equal(tracks.length,2);
});
