import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('./paint.js', import.meta.url), 'utf8');

// Exercise the mounted app through its public controls. Only ImageData creation,
// presentation and the final browser download are stubbed.
function setup() {
  let image, download;
  const window = {};
  const document = {
    createElement(tag) {
      assert.equal(tag,'a');
      return {remove(){}, click() { download = [this.download, this.href]; }};
    }
  };
  const URL={createObjectURL:blob=>'blob:'+blob.type,revokeObjectURL:url=>assert.equal(url,'blob:image/png')};
  runInNewContext(source, {window, document,URL,setTimeout:f=>f()});
  function mount() {
    const elements = new Map();
    function get(selector) {
      if (!elements.has(selector)) elements.set(selector, {style:{setProperty(){}}});
      return elements.get(selector);
    }
    const canvas = get('canvas');
    canvas.getContext = () => ({
      createImageData(w,h) { return {data:new Uint8ClampedArray(w*h*4)}; },
      putImageData(value) { image = value.data; }
    });
    canvas.getBoundingClientRect = () => ({left:25,top:100,width:320,height:200});
    canvas.setPointerCapture = id => assert.equal(id,1);
    canvas.focus = () => {};
    canvas.toBlob = (callback,type) => {assert.equal(type,'image/png'); callback({type})};
    const root = {append(){},querySelector:get, querySelectorAll:()=>[], remove(){this.removed=true}};
    const host = {querySelector:()=>root};
    const close = window.deskApps.paint(host);
    const pixel = (x,y) => {
      const offset = 4 * (x+y*640);
      return Buffer.from(image.subarray(offset,offset+4)).toString('hex');
    };
    function event(x,y,button=0) {
      return {pointerId:1, isPrimary:true, button, clientX:25+x/2,clientY:100+y/2,preventDefault(){}};
    }
    function pointer(kind,...args) { canvas['onpointer'+kind](event(...args)); }
    function draw(x,y,x2=x,y2=y,button=0) {
      pointer('down',x,y,button);pointer('move',x2,y2,button);pointer('up',x2,y2,button);
    }
    function press(key,extras={}) {
      let handled = false;
      root.onkeydown({key,target:canvas,preventDefault(){handled=true;},stopPropagation(){},...extras});
      assert.ok(handled);
    }
    const click = dataset => root.onclick({target:{closest:()=>({dataset})}});
    return {mount,close,root,canvas,page:host.innerHTML,pixel,draw,pointer,click,press,get,download:()=>download};
  }
  return mount();
}

const white='ffffffff', black='000000ff';
test('Paint scales the pointer, joins strokes and retains undo and redo across window mounts',()=>{
  const p=setup();
  assert.equal((p.page.match(/data-tool="/g)||[]).length,10);
  assert.equal((p.page.match(/data-ink="/g)||[]).length,24);
  p.draw(60,20,500,20);
  assert.equal(p.pixel(315,20),black);
  assert.equal(p.pixel(315,30),white);
  p.click({command:'clear'});
  assert.equal(p.pixel(315,20),white);
  p.press('z',{ctrlKey:true});
  p.close();
  assert.ok(p.root.removed);
  const q=p.mount();
  assert.equal(q.pixel(315,20),black);
  q.click({command:'undo'});
  assert.equal(q.pixel(315,20),white);
  q.click({command:'redo'});
  assert.equal(q.pixel(315,20),black);
  q.draw(10,10);
  assert.equal(q.get('[data-command=redo]').disabled,true);
  q.click({command:'save'});
  assert.deepEqual(q.download(),['My-first-PC.png','blob:image/png']);
});

test('Paint replaces temporary outlines, flood-fills only adjacent pixels and clips the drawing edge',()=>{
  const p=setup();
  p.click({tool:'rect'});
  p.click({size:'0'});
  p.pointer('down',0,0);
  p.pointer('move',120,130);
  assert.equal(p.pixel(120,40),black);
  p.pointer('up',160,150);
  assert.equal(p.pixel(120,40),white);
  p.click({tool:'fill'});p.click({ink:'#d44950'});
  p.draw(100,100);
  assert.equal(p.pixel(1,1),'d44950ff');
  assert.equal(p.pixel(159,149),'d44950ff');
  assert.equal(p.pixel(160,149),black);
  assert.equal(p.pixel(161,149),white);
  p.click({tool:'line'});p.click({ink:'#000000'});
  p.draw(320,-20,320,430);
  p.click({tool:'fill'});p.click({ink:'#123456'});
  p.draw(10,310);
  assert.equal(p.pixel(0,399),'123456ff');
  assert.equal(p.pixel(639,0),white);
  assert.equal(p.pixel(639,398),white);
});

test('Paint uses the back color, samples ink, cancels previews and can stamp with keyboard only',()=>{
  const p=setup();
  p.click({ink:'#2168ad'});p.draw(20,20);p.click({ink:'#ff0000'});
  p.click({tool:'picker'});p.draw(20,20);
  p.draw(50,30);
  assert.equal(p.pixel(50,30),'2168adff');
  p.draw(50,30,50,30,2);
  assert.equal(p.pixel(50,30),white);
  p.click({tool:'oval'});
  p.pointer('down',20,20);p.pointer('move',250,250);
  assert.equal(p.pixel(250,135),'2168adff');
  p.pointer('cancel',250,250);
  assert.equal(p.pixel(250,135),white);
  p.canvas.onfocus();
  p.click({tool:'stamp'});
  p.press(' ');p.press('ArrowRight',{shiftKey:true});p.press(' ');
  assert.notEqual(p.pixel(260,250),white);
  p.press('z',{metaKey:true});
  assert.equal(p.pixel(260,250),white);
  p.press('z',{metaKey:true,shiftKey:true});
  assert.notEqual(p.pixel(260,250),white);
});

test('Paint groups keyboard strokes, discards cancelled edits and bounds the history',()=>{
  const p=setup();
  p.press(' ');
  p.press('ArrowLeft',{shiftKey:true});p.press('ArrowDown',{shiftKey:true});
  assert.equal(p.pixel(310,205),black);
  p.press('Escape');
  assert.equal(p.pixel(310,205),white);
  for (let i=0;i<12;i++) p.draw(10+i*10,35);
  for (let i=0;i<12;i++) p.click({command:'undo'});
  assert.equal(p.pixel(20,35),black);
  assert.equal(p.pixel(30,35),white);
  assert.equal(p.get('[data-command=undo]').disabled,true);
});
