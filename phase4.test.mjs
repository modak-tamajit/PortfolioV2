import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {settings,applySettings,escapeText} from './library.mjs';
import register from './projects.js';
import {renderArticles} from './chapters/articles.mjs';
import {renderOperations,operations} from './chapters/operations.mjs';

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const index=read('index.html');
test('all four cases are real offline articles from a single content register',()=>{
  assert.ok(index.includes(applySettings(renderArticles())));
  assert.equal((index.match(/<article class="case-article"/g)||[]).length,4);
  assert.equal((index.match(/<h1[> ]/g)||[]).length,1);
  for(const s of register.studies){
    const article=index.split('class="case-article" id="'+s.id+'"')[1].split('</article>')[0];
    for(const key of ['title','role','credit','question','scope','observed','mechanism','limits','next']){
      assert.ok(s[key] && article.includes(applySettings(s[key])),s.id+' · '+key);
    }
    assert.ok(article.includes('href="#work"'));
    assert.ok(article.includes('href="#'+s.related[0]+'"'));
    assert.ok(s.evidence.length || article.includes('private'));
  }
});
test('offline export keeps lab scripts inert until selected and embeds only the selected storefront image',()=>{
  const offline=read('First-PC.html');
  for(const id of ['terminal','deploy','architecture','contribution']){
    assert.ok(offline.includes('<template data-lab="'+id+'"><script>'+read('lab/'+id+'.js')+'</script></template>'));
  }
  const photo=readFileSync(new URL('./assets/'+settings.images.sweets,import.meta.url));
  const store=offline.split('<article class="archive-store">')[1].split('</article>')[0];
  assert.equal((store.match(/<img\b/g)||[]).length,1);
  assert.ok(photo.length && store.includes(photo.toString('base64')));
  assert.ok(!offline.includes('T:/'));
});
test('archive uses one storefront image and direct website and repository links',()=>{
  assert.ok(index.includes(applySettings(read('chapters/archive.html')).trim()));
  const store=index.split('<article class="archive-store">')[1].split('</article>')[0];
  assert.deepEqual([...store.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(m=>m[1]),['assets/'+settings.images.sweets]);
  assert.doesNotMatch(store,/<button|Frame loader/);
  assert.ok(store.includes('href="'+escapeText(settings.links.sweets)+'">Visit website'));
  assert.ok(store.includes('href="'+escapeText(settings.links.enquiry)+'">Enquiry code'));
});
function mapPreview(){
  const node=path=>({
    dataset:{path},setAttribute(key,value){this[key]=value},focus(){this.focused=true},
    fields:{},querySelector(key){return this.fields[key]||={}}
  });
  const buttons=Array.from({length:3},()=>node());
  const choices=['ridge','canal'].map(node),targets=['canal','ridge'].map(node);
  const roads=Array.from({length:6},()=>({classList:{toggle(key,value){this[key]=value}}}));
  const legs=Array.from({length:3},()=>node());
  const reset=node(),itinerary={querySelectorAll:()=>legs,querySelector:()=>reset};
  const time={},status={},via={};
  const map={
    dataset:{},
    querySelectorAll:key=>({'.archive-tools button':buttons,'.atlas-links use':roads,'.atlas-choice':choices,'.atlas-hit g':targets})[key],
    querySelector:key=>({'.map-time':time,'#map-answer':status,'.atlas-via':via,'.atlas-legs':itinerary})[key]
  };
  runInNewContext(read('chapters/archive.js'),{document:{querySelector:()=>map}});
  const matching=key=>roads.flatMap((road,i)=>road.classList[key]?[i]:[]);
  return {map,buttons,matching,choices,targets,legs,reset,itinerary,time,status,via};
}
test('the map shows the open path and closed roads through a complete flood cycle',()=>{
  const archive=read('chapters/archive.html');
  const links=archive.split('<g class="atlas-links"')[1].split('</g>')[0];
  assert.deepEqual([...links.matchAll(/href="#atlas-([a-z]+)"/g)].map(m=>m[1]),['west','low','east','school','high','slope']);
  assert.equal((archive.match(/aria-controls="atlas-itinerary"/g)||[]).length,2);
  const {map,matching,buttons,choices,itinerary,time,status}=mapPreview();
  for(const stage of [0,1,2,0]){
    buttons[stage].onclick();
    assert.equal(map.dataset.flood,['dry','rising','blocked'][stage]);
    assert.equal(map.dataset.route,['canal','ridge','none'][stage]);
    assert.equal(time.textContent,['6 min','8 min','No route'][stage]);
    assert.match(status.textContent,[/6 minutes/,/8 minutes/,/Neither route/][stage]);
    assert.deepEqual(matching('route'),[[0,1,2],[3,4,5],[]][stage]);
    assert.deepEqual(matching('blocked'),[[],[1],[1,5]][stage]);
    assert.deepEqual(choices.map(b=>b.fields.span.textContent),[['8 min','6 min'],['8 min','Closed'],['Closed','Closed']][stage]);
    assert.deepEqual(buttons.map(b=>b['aria-pressed']),buttons.map((_,i)=>String(stage===i)));
    assert.equal(itinerary.hidden,true);
  }
});
test('the map gives road-by-road times and reports a closed segment without offering a blocked journey',()=>{
  const {matching,buttons,choices,targets,legs,reset,itinerary,time,status}=mapPreview();
  const costs=()=>legs.map(row=>row.fields.b.textContent);
  choices[0].onclick();
  assert.equal(itinerary.hidden,false);
  assert.equal(choices[0]['aria-expanded'],'true');
  assert.deepEqual(costs(),['3 min','3 min','2 min']);
  assert.deepEqual(matching('route'),[3,4,5]);
  assert.equal(time.textContent,'8 min');
  targets[1].onclick();
  assert.equal(itinerary.hidden,true);
  assert.equal(time.textContent,'6 min');
  targets[0].onclick();
  assert.deepEqual(costs(),['2 min','2 min','2 min']);
  buttons[1].onclick();
  assert.equal(itinerary.hidden,true);
  choices[1].onclick();
  assert.deepEqual(costs(),['2 min','Closed','2 min']);
  assert.equal(time.textContent,'Closed');
  assert.deepEqual(matching('route'),[]);
  assert.match(status.textContent,/Ridge Road is still open/);
  reset.onclick();
  assert.equal(time.textContent,'8 min');
  assert.ok(buttons[1].focused);
  buttons[2].onclick();
  targets[1].onclick();
  assert.deepEqual(costs(),['3 min','3 min','Closed']);
  assert.match(status.textContent,/Neither route/);
  assert.deepEqual(matching('route'),[]);
});
test('the map removes flooded edges and recomputes six, eight and no route',()=>{
  const code=read('chapters/archive.js').split('(() =>')[0];
  const calc=runInNewContext(code+';drillRoute');
  assert.deepEqual([0,1,2].map(i=>calc(i).minutes),[6,8,0]);
  assert.equal(calc(2).path.length,0);
  for(const stage of [0,1,2])assert.ok(calc(stage).path.every(i=>!calc(stage).closed.includes(i)));
});

function harness(){
 const nodes=new Map(),groups=new Map();
 const node=()=>({
   value:'30',dataset:{},checked:false,children:[],classList:{toggle(){}},
   setAttribute(k,v){this[k]=v},focus(){this.focused=true},querySelector(){return this},
   append(...items){this.children.push(...items)},replaceChildren(){this.children=[]}
 });
 const q=key=>{if(!nodes.has(key))nodes.set(key,node());return nodes.get(key)};
 const all=key=>{
   if(!groups.has(key))groups.set(key,[0,1,2].map(i=>Object.assign(node(),{dataset:{node:String(i)}})));
   return groups.get(key);
 };
 q('#ops-data').textContent=JSON.stringify(operations);
 const root={querySelector:q,querySelectorAll:all};
 const ctx={document:{documentElement:{dataset:{motion:'off'}},querySelector:()=>root,createElement:node},window:{}};
 runInNewContext(read('chapters/operations.js'),ctx);
 return {q,all,ctx,next:()=>q('#ops-next').onclick(),value:()=>q('.ops-report b').textContent};
}
test('reconnection depends on the offline interval and replay restores initial state',()=>{
 assert.ok(index.includes(applySettings(renderOperations())));
 const {q,next,value}=harness();
 next();assert.equal(value(),'12:15');next();assert.equal(value(),'No reply');
 next();assert.equal(value(),'14:30 left');
 const delay=q('.ops-delay input');
 delay.value='120';delay.oninput();assert.equal(value(),'13:00 left');
 next();assert.equal(value(),'12:00');assert.equal(delay.value,'30');
 assert.equal(q('.ops-record dl').children.length,10);
});
test('the restore drill blocks a changed snapshot and validates a new copy first',()=>{
 const {q,next,value,ctx}=harness();
 ctx.window.selectTrace('nexux');assert.equal(value(),'Saved');
 const check=q('.ops-corrupt input');
 check.checked=true;check.onchange();next();assert.equal(value(),'Blocked');
 assert.equal(q('#ops-next').textContent,'Take fresh backup');
 next();assert.equal(value(),'Verified');next();assert.equal(value(),'Restored');
 next();assert.equal(value(),'Checked');q('#ops-reset').onclick();assert.equal(value(),'Saved');
});
test('allocator evidence compares both streams and preserves the open issue',()=>{
 const {q,all,next,value,ctx}=harness();
 all('[data-trace]')[2].onclick();assert.equal(value(),'9 tests');next();assert.equal(value(),'84 passed');
 next();assert.equal(value(),'184 errors');next();assert.equal(value(),'Open issue');
 ctx.window.selectTrace('forgeos');next();
 const check=q('.ops-output input');check.checked=true;check.onchange();
 assert.equal(value(),'184 errors');next();assert.equal(value(),'Open issue');
 assert.equal(q('.case-related').href,'#forgeos');
});
