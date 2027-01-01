import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {settings,applySettings,escapeText} from './library.mjs';
import {runInNewContext} from 'node:vm';

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const page=read('index.html'),portable=read('First-PC.html');
const {profile,images}=settings;
const address=profile.email;
const footer=applySettings(read('chapters/contact.html')).trim();
test('the contact page and opener provide direct destinations and four complete editable drafts',()=>{
  assert.ok(page.includes(footer));
  assert.ok(page.includes('<h1><span>'+escapeText(profile.firstName)+'</span><br><em>'+escapeText(profile.lastName)+'<span>.</span></em></h1>'));
  assert.ok(page.includes('<p class="lede">'+escapeText(profile.intro)+' <strong>'+escapeText(profile.highlight)+'</strong></p>'));
  const opener=page.split('<nav class="social" aria-label="Direct contact">')[1].split('</nav>')[0];
  for(const href of ['mailto:'+address,profile.github,profile.linkedin]){
    for(const block of [opener,footer])assert.ok(block.includes('href="'+escapeText(href)+'"'));
  }
  const keys=footer.split('class="key-bed"')[1];
  assert.deepEqual(Array.from(keys.matchAll(/href="([^"]+)"/g),m=>m[1]).filter(u=>u.startsWith('mailto:')).map(href=>{
    const url=new URL(href.replaceAll('&amp;','&'));
    assert.equal(url.pathname,address);
    assert.deepEqual([...url.searchParams.keys()],['subject','body']);
    const message=url.searchParams.get('body');
    assert.ok(message.startsWith('Hi '+profile.firstName+',\r\n\r\n'));
    assert.ok(message.endsWith('\r\n\r\nBest,\r\n[Your name]'));
    assert.ok(Object.values(settings.drafts).some(text=>message.includes(text.replace(/\r?\n/g,'\r\n'))));
    return url.searchParams.get('subject');
  }),['Professional opportunities','Developer communities','Engineering collaborations','Hello '+profile.firstName]);
  assert.equal(new Set([...keys.matchAll(/amp;body=([^"]+)/g)].map(m=>m[1])).size,4);
  assert.ok(footer.includes('>'+address+'</a>'));
  assert.doesNotMatch(footer,/<form|type="submit"|message sent/i);
  assert.doesNotMatch(read('chapters/contact.js'),/fetch\(|sendBeacon|localStorage/);
});
test('journal, complete navigation and main contact survive without scripting',()=>{
  const plain=page.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
  const nav=plain.split('aria-label="Reading menu">')[1].split('</nav>')[0];
  for(const id of ['home','work','archive','devops','lab','about','journal','community','contact']){
    assert.ok(nav.includes('href="#'+id+'"'));
    assert.ok(plain.includes('id="'+id+'"'));
  }
  assert.ok(plain.includes(applySettings(read('chapters/paper.html')).trim()));
  assert.equal((plain.match(/href="https:\/\/dev.to\/tamajit_modak\//g)||[]).length,2);
  assert.ok(plain.includes(footer));
  assert.match(footer,/class="copy"[^>]*hidden/);
});
test('the scene starts deferred with a smaller desk and one shared XP texture',()=>{
  assert.ok(page.includes('<template id="scene-source"><script src="scene.min.js"></script></template>'));
  assert.ok(portable.includes('<template id="scene-source"><script>'+read('scene.min.js')+'</script></template>'));
  assert.ok(portable.includes(read('chapters/contact.js')));
  assert.ok(read('interaction.js').includes('navigator.connection?.saveData'));
  assert.ok(read('models/runtime.js').includes("addEventListener('webglcontextlost'"));
  const desk=readFileSync(new URL('assets/'+images.desk,import.meta.url));
  assert.ok(desk.length && portable.includes(desk.toString('base64')));
  if(images.desk==='desk.webp')assert.ok(desk.length<200000);
  // Preserve the original bundle budget without limiting the size of replacement artwork.
  const withoutMusic=portable.replace(/data-song="data:audio\/[^"]+"/g,'');
  const templates=['shell.html','chapters/archive.html','chapters/paper.html'].map(read).join('\n');
  const art=templates.match(/assets\/[\w.-]+\.(?:jpg|png|webp|svg|ico)\b/g);
  const custom=art.some(src=>applySettings(src)!==src);
  const codeOnly=withoutMusic.replace(/data:image\/[^;]+;base64,[\w+/=]+/g,'');
  assert.ok(Buffer.byteLength(custom?codeOnly:withoutMusic)<(custom?1750000:3000000));
  assert.doesNotMatch(portable,/(?:src|content|href)="assets\//);
  assert.doesNotMatch(page,/content="noindex"/);
  assert.ok(page.includes('property="og:image" content="assets/'+images.social+'"'));
  const icon=page.match(/<link rel="icon" [^>]*href="([^"]+)"/);
  assert.equal(icon?.[1],'assets/'+images.favicon);
});

function simulate(writeText, canSelect=true){
  const coords={width:640,left:0,top:0,height:300};
  const node=()=>({
    hidden:true,attr:{},textContent:'',events:{},style:{setProperty(k,v){this[k]=v}},
    getBoundingClientRect:()=>coords,addEventListener(k,f){this.events[k]=f},
    setAttribute(k,v){this.attr[k]=v},removeAttribute(k){delete this.attr[k]},getAttribute(k){return this.attr[k]},
    focus(){this.focused=true}
  });
  const copy=node(),note=node(),email=node(),board=node(),bed=node(),paths=[node(),node(),node()];
  const keys=[node(),node(),node(),node()];
  email.textContent=address;
  board.querySelectorAll=()=>keys;
  board.querySelector=()=>keys.find(k=>k.focused);
  const elements={'.copy':copy,'.copy-note':note,'.email a':email,'.email':node(),'.socket':node(),'.plug':node(),
    '.switchboard':board,'.cable':{querySelectorAll:()=>paths},'.key-bed':bed};
  const desk={...node(),querySelector:s=>elements[s],classList:{toggle(k,v){desk.lit=v}}};
  let selection='';
  const ctx={
    document:{querySelector:()=>desk,fonts:{ready:Promise.resolve()},createRange(){
      return {selectNodeContents(n){this.text=n.textContent}};
    }},
    window:{addEventListener(){},getSelection:()=>({
      removeAllRanges(){selection=''},addRange(r){if(canSelect)selection=r.text},toString:()=>selection
    })},
    setTimeout(fn){ctx.dismiss=fn;return 1},clearTimeout(){},matchMedia:()=>({matches:false}),
    requestAnimationFrame:fn=>fn(),navigator:{clipboard:{writeText}}
  };
  runInNewContext(read('chapters/contact.js'),ctx);
  return {copy,note,board,keys,ctx,paths,desk,selection:()=>selection};
}
test('only a completed clipboard write reports success, and repeated clicks do not duplicate it',async()=>{
  const calls=[];
  let finish;
  const {copy,note,ctx}=simulate(value=>new Promise(ok=>{calls.push(value);finish=ok}));
  assert.equal(copy.hidden,false);
  const pending=copy.onclick();
  await copy.onclick();
  assert.deepEqual(calls,[address]);
  assert.equal(note.textContent,'');
  finish();await pending;
  assert.equal(note.textContent,'Copied email address.');
  assert.equal(copy.getAttribute('aria-busy'),undefined);
  ctx.dismiss();
  assert.equal(note.textContent,'');
});
test('blocked clipboard permission selects only the address and offers manual copy',async()=>{
  const {copy,note,selection}=simulate(async()=>{throw new Error('permission')});
  await copy.onclick();
  assert.equal(selection(),address);
  assert.match(note.textContent,/Selected.*Copy/);
  assert.doesNotMatch(note.textContent,/Copied/);
});
test('when selection also fails the page never claims to have copied anything',async()=>{
  const {copy,note,selection}=simulate(undefined,false);
  await copy.onclick();
  assert.equal(selection(),'');
  assert.match(note.textContent,/manually/);
});
test('the four email keys wrap on arrows without trapping Tab or intercepting Enter',()=>{
  const {board,keys,paths,desk}=simulate();
  for(const [i,key,dest] of [[0,'ArrowUp',3],[3,'ArrowDown',0],[2,'Home',0],[1,'End',3],[1,'Tab',null],[2,'Enter',null]]){
    keys.forEach(k=>k.focused=false);
    let prevented=false;
    board.events.keydown({target:keys[i],key,preventDefault(){prevented=true}});
    assert.equal(prevented,dest!==null);
    assert.equal(keys.findIndex(k=>k.focused),dest??-1);
    board.events.focusin();
    assert.equal(desk.lit,dest!==null);
  }
  assert.ok(paths.every(path=>/^M/.test(path.attr.d)&&!path.attr.d.includes('NaN')));
});
