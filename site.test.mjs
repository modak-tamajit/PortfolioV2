import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmdirSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {runInNewContext,Script} from 'node:vm';
import {settings,escapeText} from './library.mjs';
import {cameraPose,focal,homography} from './models/path.mjs';

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const html=read('index.html');
const scripts=Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>m[1]);
const {entries,posters}=runInNewContext(read('projects.js')+
  '\n({entries: studies, posters: studies.map((s,i)=>illustration(i))})');

test('scripts parse and navigation targets are unique and reachable',()=>{
  for (const name of scripts) new Script(read(name));
  const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  for(const s of entries)assert.ok(ids.includes(s.id),s.id);
  assert.equal(new Set(ids).size,ids.length);
  for (const [,ref] of html.matchAll(/(?:href="#|aria-controls=")([^"]+)"/g))assert.ok(ids.includes(ref),ref);
});

test('four project presentations have corresponding project entries, illustrations and technical text',()=>{
  const refs=[...html.matchAll(/class="study-link" href="#([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(refs,['forgeos','echonav','nexux','extracta']);
  assert.deepEqual(refs,Array.from(entries,s=>s.id));
  assert.equal(new Set(posters).size,4);
  for(const s of entries){
    assert.ok(s.role && s.limits && s.mechanism && s.question);
    if(s.id!=='nexux')assert.ok(s.evidence.length);
    for(const [,url] of s.evidence)assert.equal(new URL(url).hostname,'github.com');
  }
});

test('mail subjects are distinct and all contact links are direct',()=>{
  const mail=[...html.matchAll(/href="(mailto:[^"]+)"/g)].map(m=>new URL(m[1]));
  assert.deepEqual([...new Set(mail.map(m=>m.pathname))],[settings.profile.email]);
  assert.equal(new Set(mail.map(m=>m.searchParams.get('subject')).filter(Boolean)).size,4);
  assert.ok(mail.some(m=>!m.search));
  for(const link of [settings.profile.github,settings.profile.linkedin]){
    assert.ok(html.includes('href="'+escapeText(link)+'"'));
  }
});

test('all four simulations handle input, reset and cleanup',()=>{
  const fields=new Map();
  const make=()=>({
    style:{},dataset:{},value:'1',classList:{add(){},toggle(){}},children:[],setAttribute(){},matches:()=>false,
    replaceChildren(...nodes){this.children=nodes;},append(item){this.children.push(item);},
    querySelector(k){if(!fields.has(k))fields.set(k,make());return fields.get(k)},
    querySelectorAll(){return []}
  });
  const timers=new Set();
  let now=0;
  const ctx={window:{},document:{createElement:make},Date:{now:()=>now},
    setInterval(fn){timers.add(fn);return fn},clearInterval(fn){timers.delete(fn)}};
  runInNewContext(read('case-demos.js'),ctx);
  const box=make(),mount=i=>{fields.clear();return ctx.window.mountDemo(box,i)};
  const readStatus=()=>fields.get('.cd-note strong').textContent;
  const dispose=mount(0);
  assert.equal(fields.get('.cd-heap').children.length,4);
  fields.get('.cd-heap').children[1].onclick();
  assert.equal(fields.get('.cd-heap').children.length,2);
  fields.get('.cd-reset').onclick();
  assert.equal(fields.get('.cd-heap').children.length,4);
  dispose();
  mount(1);
  assert.match(readStatus(),/Quiet/);
  const range=fields.get('input');
  range.value='3';range.oninput();
  assert.match(readStatus(),/Announce/);
  const stop=mount(2);
  const pick=fields.get('[data-choice="1"]'),submit=fields.get('.cd-fill');
  pick.onclick();submit.onclick();
  assert.match(readStatus(),/synced/);
  assert.equal(fields.get('.cd-count').textContent,'1 commit');
  stop();assert.equal(timers.size,0);
  mount(3);
  const score=fields.get('[type="range"]');
  assert.match(readStatus(),/Save only/);
  score.value='78';score.oninput();assert.match(readStatus(),/Suggest/);
  score.value='71';score.oninput();assert.match(readStatus(),/review/);
});

test('motion, reduced-motion and power controls are wired into the wallpaper',()=>{
  assert.match(read('interaction.js'),/prefers-reduced-motion: reduce/);
  assert.match(read('responsive.css'),/data-motion=off/);
  for(const term of ['state.power','state.screen','state.motion','document.hidden','IntersectionObserver'])assert.ok(read('lake.js').includes(term));
});

test('XP desktop and the four period shortcuts are available offline',()=>{
  assert.match(html,/<html[^>]+data-wallpaper="xp"/);
  const games=[...html.matchAll(/<button class="xp-icon" type="button" data-xp="(\w+)"[^>]*>.*?src="(assets\/[^"]+)"/g)];
  assert.deepEqual(games.map(m=>m[1]),['maxpayne','igi','luxor','hitman']);
  const details=runInNewContext(read('desktop.js')+';desktopEntries',{window:{}});
  const offline=read('First-PC.html');
  const {icons,wallpaper}=settings.desk;
  const original={maxpayne:'maxpayne.ico',igi:'igi.png',luxor:'luxor.jpg',hitman:'hitman.jpg'};
  for(const [,key,file] of games){
    assert.equal(file,'assets/'+icons[key]);
    const icon=readFileSync(new URL(file,import.meta.url));
    assert.ok(icon.length>(icons[key]===original[key]?1000:0),file);
    assert.ok(offline.includes(icon.toString('base64')),file);
    if(key==='igi'){
      assert.equal(details.igi[0],'Project I.G.I.');
      assert.equal(details.igi[1],'2000 · I’m Going In');
      assert.doesNotMatch(read('desktop.css'),/data-xp=igi/);
    }else assert.match(details[key][1],/^200[2-5]/);
  }
  assert.ok(html.includes('id="wallpaper" src="assets/'+wallpaper+'"'));
  const wallpaperBytes=readFileSync(new URL('assets/'+wallpaper,import.meta.url));
  const source=wallpaperBytes.toString('base64');
  assert.ok(source.length>0);
  assert.ok(!read('scene.min.js').includes(source));
  const textures=[...offline.matchAll(/id="wallpaper" src="data:image\/[^;]+;base64,([^"]+)"/g)];
  assert.equal(textures.length,1);
  assert.ok(textures[0][1]===source);
  // The same file can legitimately serve as a custom portrait or desk as well.
  const images=[...Object.values(settings.images),...Object.values(icons)];
  const shared=images.filter(name=>readFileSync(new URL('assets/'+name,import.meta.url)).equals(wallpaperBytes));
  assert.equal(offline.split(source).length-1,1+shared.length);
  assert.match(read('lake.js'),/state.wallpaper === 'lake'/);
});

test('game name and canonical link agree across the index, case, and plain HTML',()=>{
  assert.equal(entries[2].title,'N.E.X.U.X');
  assert.equal(entries[2].id,'nexux');
  assert.match(entries[2].mechanism,/detective game/i);
  assert.match(html,/id="nexux-title">N\.E\.X\.U\.X<\/h2>/);
  assert.match(html,/href="#nexux"><span class="number">03<\/span><span>N\.E\.X\.U\.X</);
  assert.match(html,/href="#nexux">My game · N\.E\.X\.U\.X<\/a>/);
  assert.doesNotMatch(html,/N\.E\.X\.U\.S|Nexus OS/i);
  assert.match(read('interaction.js'),/location.hash==='#nexus'\?'#nexux'/);
});

const viewports=[[390,844,true],[768,1024,true],[1280,960,false],[1366,768,false],[2560,1080,false]];

test('the camera advances continuously through the glass and reverses with scroll',()=>{
  for(const [w,h,small] of viewports){
    const pose=t=>cameraPose(t,w/h,small);
    const start=pose(0),end=pose(1);
    assert.deepEqual(pose(-.05),start);
    assert.deepEqual(pose(1.05),end);
    assert.ok(start.z>0 && end.z<0);
    const forward=Array.from({length:1001},(_,i)=>pose(i/1000));
    for(let i=1000;i>0;i--){
      const next=pose((i-1)/1000);
      assert.deepEqual(next,forward[i-1]);
      assert.ok(next.d>forward[i].d && next.d-forward[i].d<.25);
    }
    const crossing=pose(.69);
    assert.ok(Math.abs(crossing.z)<1e-8);
    assert.equal(crossing.inside,true);
    assert.ok(pose(.689).z>0 && pose(.691).z<0);
  }
});

test('the wallpaper fills the viewport before handing off from the CRT to the gallery',()=>{
  for(const [w,h,small] of viewports){
    // Check opposite pointer extremes to catch parallax exposing the bezel.
    for(const side of [-1,1]){
      const pose=t=>cameraPose(t,w/h,small,side,-side);
      const last=pose(.612),first=pose(.613);
      assert.equal(last.inside,false);
      assert.equal(first.inside,true);
      for(const p of [last,first]){
        assert.equal(p.blend,1);
        assert.equal(p.u,.5);
        assert.equal(p.v,.5);
        assert.ok(Math.abs(p.yaw)+Math.abs(p.pitch)<1e-8);
        // A conservative rectangle inside the curved glass, including edge depth.
        const visibleHeight=(p.z+.09)/focal;
        assert.ok(visibleHeight<2.4 && visibleHeight*w/h<3.35);
      }
    }
  }
});

test('desktop links follow the projected glass at the corners and inside the screen',()=>{
  const width=460,height=330;
  // Perspective projection of a tilted screen with different left and right depths.
  const project=(x,y)=>({x:(245+200*x+35*y)/(1+.23*x-.08*y),y:(100+20*x+180*y)/(1+.23*x-.08*y)});
  const corners=[project(0,0),project(1,0),project(1,1),project(0,1)];
  const m=homography(corners,width,height);
  assert.equal(m.length,16);
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1],[.145,.2],[.145,.5],[.145,.8]]){
    const x=u*width,y=v*height,expected=project(u,v);
    // CSS matrix3d is column-major. Divide by w to recover viewport pixels.
    const row=i=>m[i]*x+m[i+4]*y+m[i+12];
    assert.ok(Math.abs(row(0)/row(3)-expected.x)<1e-6);
    assert.ok(Math.abs(row(1)/row(3)-expected.y)<1e-6);
  }
});

test('standalone build embeds local resources and scripts',()=>{
  const d=mkdtempSync(join(tmpdir(),'tm-desk-'));
  const out=join(d,'built.html');
  try{
    execFileSync(process.execPath,[fileURLToPath(new URL('build.mjs',import.meta.url)),out],{cwd:d});
    const page=readFileSync(out,'utf8');
    const {desk,images}=settings;
    const formats={png:'png',jpg:'jpeg',webp:'webp',svg:'svg+xml',ico:'x-icon'};
    const files=[desk.wallpaper,...Object.values(desk.icons),...Object.values(images),'walkman.webp','echonav-frame.webp','xp-computer.webp','xp-documents.webp','xp-folder.webp','xp-mail.webp','xp-notepad.webp','xp-notepad.webp','xp-paint.webp','xp-speaker.webp','xp-mine.webp','xp-solitaire.webp','xp-recycle.webp'];
    const expected=files.map(name=>formats[name.split('.').at(-1).toLowerCase()]);
    const embedded=[...page.matchAll(/data:image\/([\w.+-]+);base64,/g)].map(m=>m[1]);
    assert.deepEqual(embedded.sort(),expected.sort());
    for(const s of scripts) assert.ok(page.includes(read(s)));
    assert.ok(!/src="assets|url\(assets|<script src=|127\.0\.0\.1/.test(page));
    assert.ok(page.includes('font-notices'));
    assert.ok(page.includes('three.js authors') || page.includes('three.js Authors'));
    assert.ok(page.includes(read('phase2.css')));
    assert.ok(page.includes(read('desktop.css')));
  }finally{
    try{unlinkSync(out)}catch(e){if(e.code!=='ENOENT')throw e}
    rmdirSync(d);
  }
});
