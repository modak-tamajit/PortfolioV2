import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync,readdirSync,lstatSync} from 'node:fs';
import {join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {publicFiles,stageSite} from './publish.mjs';
import {tracks,settings} from './library.mjs';
function target(t){
  const out=mkdtempSync(join(tmpdir(),'first-pc-deploy-'));
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  return out;
}
function checkResources(out,root,paths){
  for(const file of paths){
    if(!/\.(html|css)$/.test(file))continue;
    // Pages serves the 404 document at the originally requested URL.
    const from=new URL(file==='404.html'?'missing/page':file,root);
    const text=readFileSync(join(out,file),'utf8');
    function check(ref){
      if(/^(?:#|mailto:|data:)/.test(ref))return;
      const url=new URL(ref,from);
      if(url.origin!==root.origin)return;
      const label=file+' -> '+ref;
      assert.ok(url.pathname.startsWith(root.pathname),label+' escapes the site path');
      const name=decodeURIComponent(url.pathname.slice(root.pathname.length))||'index.html';
      assert.ok(paths.has(name),label+' is missing');
    }
    if(file.endsWith('.html')){
      for(const [,ref] of text.matchAll(/\b(?:href|src|data-song)="([^"]+)"/g))check(ref);
    }
    // Consume quoted data URIs as a whole, including embedded SVG url(#...) filters.
    for(const [,d,s,plain] of text.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/gi))check(d??s??plain);
  }
}
for(const base of ['/','/first-pc/','/PortfolioV2/'])test('static delivery at '+base+' including case-sensitive nested assets and 404 recovery',t=>{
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
  checkResources(out,new URL('https://example.org'+base),paths);
  for(const dest of ['assets/'+settings.images.favicon,'#home','#work','#contact'])assert.ok(text('404.html').includes('"'+base+dest+'"'));
  assert.equal(text('assets/Resume.txt'),readFileSync(new URL('Resume.txt',import.meta.url),'utf8'));
  assert.ok(paths.has('assets/newsreader-latin-wght-italic.woff2'));
});
// In Actions, check the exact directory about to be uploaded against configure-pages.
if(process.env.PAGES_BASE_URL!==undefined)test('Pages artifact matches the configured URL and public file list',()=>{
  const root=new URL(process.env.PAGES_BASE_URL.replace(/\/?$/,'/'));
  const out=fileURLToPath(new URL('./dist/',import.meta.url));
  const paths=new Set();
  for(const name of readdirSync(out,{recursive:true})){
    const info=lstatSync(join(out,name));
    if(info.isDirectory())continue;
    assert.ok(info.isFile() && (info.size>0||name==='.nojekyll'),name);
    paths.add(name.split(sep).join('/'));
  }
  assert.deepEqual(paths,publicFiles());
  const html=readFileSync(join(out,'index.html'),'utf8');
  assert.ok(html.includes('<link rel="canonical" href="'+root.href+'">'));
  assert.ok(html.includes('content="'+root.href+'assets/'+settings.images.social+'"'));
  assert.ok(html.includes('src="scene.min.js"'));
  checkResources(out,root,paths);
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
  for(const text of ['workflow_dispatch:', 'path: dist','pages.outputs.base_path','pages.outputs.origin','PAGES_BASE_URL: ${{ steps.pages.outputs.base_url }}','npm test']) assert.ok(flow.includes(text));
});
