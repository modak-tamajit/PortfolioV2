import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import register from './projects.js';
import {renderArticles} from './chapters/articles.mjs';
import {renderOperations,operations} from './chapters/operations.mjs';

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const index=read('index.html');
test('all four cases are real offline articles from a single content register',()=>{
  assert.ok(index.includes(renderArticles()));
  assert.equal((index.match(/<article class="case-article"/g)||[]).length,4);
  assert.equal((index.match(/<h1[> ]/g)||[]).length,1);
  for(const s of register.studies){
    const article=index.split('class="case-article" id="'+s.id+'"')[1].split('</article>')[0];
    for(const key of ['title','role','credit','question','scope','observed','mechanism','limits','next']){
      assert.ok(s[key] && article.includes(s[key]),s.id+' · '+key);
    }
    assert.ok(article.includes('href="#work"'));
    assert.ok(article.includes('href="#'+s.related[0]+'"'));
    assert.ok(s.evidence.length || article.includes('private'));
  }
});
test('offline export keeps lab scripts inert until selected and embeds the archive frames',()=>{
  const offline=read('First-PC.html');
  for(const id of ['terminal','deploy','architecture','contribution']){
    assert.ok(offline.includes('<template data-lab="'+id+'"><script>'+read('lab/'+id+'.js')+'</script></template>'));
  }
  for(const n of [1,125,250]){
    const photo=readFileSync(new URL('./assets/ambika-'+n+'.jpg',import.meta.url));
    assert.ok(offline.includes(photo.toString('base64')));
  }
  assert.ok(!offline.includes('T:/'));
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
 assert.ok(index.includes(renderOperations()));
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
