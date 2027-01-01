import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {stageSite} from './publish.mjs';
import {tracks,settings} from './library.mjs';
function target(t){
  const out=mkdtempSync(join(tmpdir(),'first-pc-deploy-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  return out;
}
for(const base of ['/','/first-pc/'])test('static delivery at '+base+' including case-sensitive nested assets and 404 recovery',t=>{
  const out=target(t);
  const paths=stageSite(out,base,'https://example.org');
  const text=p=>readFileSync(join(out,p),'utf8');
  for(const path of paths){
    assert.ok(readdirSync(join(out,path,'..')).includes(path.split('/').at(-1)));
    assert.doesNotMatch(path,/node_modules|\.mjs|\.pdf|art-direction|^shell|\.md$|\.env/);
  }
  for(const path of ['apps/mines.js','apps/paint.css','apps/solitaire.js','apps/music.js','assets/Resume.txt','scene.min.js','.nojekyll','assets/'+settings.images.social])assert.ok(paths.has(path),path);
  const html=text('index.html');
  for(const {src} of tracks())assert.ok(paths.has(decodeURIComponent(src)));
  for(const name of ['assets/site.json','assets/music/README.txt','models/still.html'])assert.ok(!paths.has(name));
  assert.ok(html.includes('https://example.org'+base+'assets/'+settings.images.social));
  assert.ok(html.includes('href="#nexux"'));
  assert.doesNotMatch(html,/(?:src|href)="\//);
  for(const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(/^(?:https?:|mailto:|#|data:)/.test(url))continue;
    assert.ok(paths.has(url),url);
  }
  for(const dest of ['assets/'+settings.images.favicon,'#home','#work','#contact'])assert.ok(text('404.html').includes('"'+base+dest+'"'));
  assert.equal(text('assets/Resume.txt'),readFileSync(new URL('Resume.txt',import.meta.url),'utf8'));
  assert.ok(paths.has('assets/newsreader-latin-wght-italic.woff2'));
});
test('refuses questionable deployment paths and stray files',t=>{
  const out=target(t);
  assert.throws(()=>stageSite(out,'../other'),/Invalid/);
  assert.throws(()=>stageSite(out,'/','http://test'),/HTTPS/);
  writeFileSync(join(out,'private.txt'),'test');
  assert.throws(()=>stageSite(out),/Unexpected output/);
});
test('all three host configurations select only the static directory',()=>{
  const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
  assert.equal(JSON.parse(read('vercel.json')).outputDirectory,'dist');
  assert.match(read('netlify.toml'),/publish = "dist"/);
  const flow=read('.github/workflows/pages.yml');
  for(const text of ['workflow_dispatch:', 'path: dist','pages.outputs.base_path','npm test']) assert.ok(flow.includes(text));
});
