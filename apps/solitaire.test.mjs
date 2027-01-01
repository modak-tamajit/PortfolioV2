import {test} from 'node:test';
import assert from 'node:assert/strict';
import gameEngine from './solitaire.js';
const {deal,draw,legal,move,hint,progress} = gameEngine;
const pack = Array.from({length:52},(_,i)=>i);
const src = (from,at=0)=>({from,at});
const inventory = game => Object.values(game).filter(Array.isArray).flat().sort((a,b)=>a-b);
function position(fields={},hidden={}) {
  const state = deal();
  for(const key of Object.keys(state)) if(Array.isArray(state[key])) state[key] = [];
  for(const key of Object.keys(state.hidden)) state.hidden[key] = hidden[key] ?? 0;
  return Object.assign(state,fields);
}

test('Solitaire deals 52 different cards, with only the last card in each column exposed',()=>{
  const first = deal(()=>.75);
  assert.deepEqual(inventory(first),pack);
  assert.equal(first.stock.length,24);
  assert.equal(progress(first),0);
  for(let i=0;i<7;i++){
    assert.equal(first['t'+i].length,i+1);
    assert.equal(first.hidden['t'+i],i);
  }
  assert.deepEqual(first,deal(()=>.75));
  assert.notDeepEqual(first,deal(()=>.55));
});

test('draw one, recycle in original order and preserve previous states for undo',()=>{
  const first = deal();
  const cards = first.stock.slice().reverse();
  let state = first;
  for(const card of cards){
    state = draw(state);
    assert.equal(state.w.at(-1),card);
  }
  assert.deepEqual(state.stock,[]);
  const recycled = draw(state);
  assert.equal(recycled.moves,25);
  assert.deepEqual(recycled.stock,first.stock);
  assert.deepEqual(first.w,[]);
  assert.equal(draw(recycled).w.at(-1),cards[0]);
  assert.deepEqual(inventory(recycled),pack);
  assert.equal(draw(position()),null);
});

test('descending mixed-color runs move together, expose one card and cannot pull a hidden card',()=>{
  // Hidden black king, red 8, black 7, red 6. Move the run to black 9.
  const first = position({t0:[12,20,6,44],t1:[8],t2:[21],t3:[9]},{t0:1});
  assert.equal(move(first,src('t0'), 't4'),null);
  assert.equal(move(first,src('t0',1),'t2'),null);
  assert.equal(move(first,src('t0',1),'t3'),null);
  assert.equal(move(first,src('t0',1),'t4'),null);
  const next = move(first,src('t0',1),'t1');
  assert.deepEqual(next.t0,[12]);
  assert.deepEqual(next.t1,[8,20,6,44]);
  assert.equal(next.hidden.t0,0);
  assert.equal(next.moves,1);
  assert.deepEqual(first.t0,[12,20,6,44]);
  assert.equal(first.hidden.t0,1);
  assert.ok(legal(next,src('t0'),'t4'));
  assert.equal(legal(position({t0:[20,19],t1:[8]}),src('t0'),'t1'),false);
});

test('each suit grows from its ace, only exposed single cards transfer and foundation cards may return',()=>{
  const first = position({w:[1,0],t0:[14],t1:[15],t2:[39,7]});
  assert.equal(legal(first,src('w'),'f0'),false);
  assert.equal(legal(first,src('w',1),'f2'),false);
  assert.equal(legal(first,src('t2'),'f3'),false);
  const ace = move(first,src('w',1),'f0');
  assert.deepEqual(ace.f0,[0]);
  const two = move(ace,src('w'),'f0');
  assert.deepEqual(two.f0,[0,1]);
  assert.equal(move(two,src('f0'),'t0'),null);
  const back = move(two,src('f0',1),'t1');
  assert.deepEqual(back.t1,[15,1]);
  assert.equal(progress(back),1);
});

test('hint finds real moves and the final king completes a 52-card game',()=>{
  const first = position({stock:pack.slice().reverse()});
  assert.equal(hint(first),undefined);
  let state = first;
  for(const card of pack){
    state = draw(state);
    const {source,to} = hint(state);
    assert.equal(to,'f'+Math.floor(card/13));
    state = move(state,source,to);
    assert.deepEqual(inventory(state),pack);
    assert.equal(progress(state),card+1);
  }
  assert.equal(progress(state),52);
  assert.equal(hint(state),undefined);
  assert.equal(hint(position({t0:[12]})),undefined);
});
