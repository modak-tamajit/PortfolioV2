// Prepare a static directory, never publish over the network.
import {readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, lstatSync,unlinkSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {settings,tracks} from './library.mjs';
const here=dirname(fileURLToPath(import.meta.url));
const read=name=>readFileSync(join(here,name),'utf8');

export function publicFiles(){
  const names=new Set(['index.html','404.html','.nojekyll']);
  for(const [,name] of read('index.html').matchAll(/(?:src|href|content)="((?:[\w-]+\/)*[\w.-]+\.(?:css|js|webp|png|jpg|svg|ico|woff2|txt))"/g))names.add(name);
  for(const track of tracks())names.add(decodeURIComponent(track.src));
  for(const name of names){
    if(!name.endsWith('.css'))continue;
    for(const [,path] of read(name).matchAll(/url\((assets\/[\w.-]+)\)/g))names.add(path);
  }
  return names;
}
export function stageSite(out,base='',origin=''){
  if(!/^\/?(?:[\w.-]+\/)*[\w.-]*$/.test(base)||base.split('/').some(p=>p==='.'||p==='..'))throw new Error('Invalid site path');
  const prefix=base.replace(/^\/+|\/+$/g,'');
  const root=prefix?'/'+prefix+'/':'/';
  const names=publicFiles();
  // Remove only generated asset copies referenced by the previous output.
  const previous=join(out,'index.html');
  const old=new Set();
  if(existsSync(previous)&&lstatSync(previous).isFile()){
    for(const [,path] of readFileSync(previous,'utf8').matchAll(/(?:data-song|src|href|content)="(assets\/[^"]+)"/g))old.add(decodeURIComponent(path));
  }
  const stale=[];
  // Refuse unrelated output files.
  function check(dir,rel=''){
    if(!existsSync(dir))return;
    if(lstatSync(dir).isSymbolicLink())throw new Error('Cannot publish through a symlink');
    for(const item of readdirSync(dir,{withFileTypes:true})){
      const path=rel+item.name;
      if(item.isDirectory())check(join(dir,item.name),path+'/');
      else if(item.isFile()&&!names.has(path)&&old.has(path))stale.push(join(dir,item.name));
      else if(!item.isFile()||!names.has(path))throw new Error('Unexpected output file '+path+'. Build in a fresh directory.');
    }
  }
  check(out);
  for(const p of stale)unlinkSync(p);
  if(origin && !/^https:\/\/[a-zA-Z0-9.-]+$/.test(origin))throw new Error('SITE_ORIGIN should be an HTTPS origin without a path');
  for(const name of names){
    let body=name==='.nojekyll'?'':readFileSync(join(here,name));
    // A missing URL can be arbitrarily deep. Anchor both markup and inline fonts at the site root.
    if(name==='404.html')body=body.toString()
      .replaceAll('assets/monogram.svg','assets/'+settings.images.favicon)
      .replace(/(href|src)="\/(?!\/)/g,'$1="'+root)
      .replace(/(url\(\s*["']?)\/(?=assets\/)/g,'$1'+root);
    if(name==='index.html' && origin){
      body=body.toString().replace('content="assets/'+settings.images.social+'"','content="'+origin+root+'assets/'+settings.images.social+'"')
        .replace('</head>','<link rel="canonical" href="'+origin+root+'">\n</head>');
    }
    mkdirSync(dirname(join(out,name)),{recursive:true});
    writeFileSync(join(out,name),body);
  }
  return names;
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const files=stageSite(join(here,'dist'),process.env.SITE_BASE_PATH,process.env.SITE_ORIGIN);
  console.log('Prepared '+files.size+' static files in dist');
}
