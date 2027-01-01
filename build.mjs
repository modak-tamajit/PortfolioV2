import {readFileSync,writeFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,dirname,resolve} from 'node:path';
const location = dirname(fileURLToPath(import.meta.url));
import {applySettings,playlist,audioTypes,extension} from './library.mjs';
import {buildSync} from 'esbuild';
import {renderArticles} from './chapters/articles.mjs';
import {renderOperations} from './chapters/operations.mjs';
// Keep index.html usable via file:// as well as the single-file export.
buildSync({
  absWorkingDir:location, entryPoints:['models/runtime.js'],outfile:'scene.min.js',
  bundle:true,format:'iife',platform:'browser',minify:true,legalComments:'none',
  target:'es2020',supported:{'inline-script':false}
});
const load = p=>readFileSync(join(location,p),'utf8');
const mime = {...audioTypes,txt:'text/plain;charset=utf-8',svg:'image/svg+xml',woff2:'font/woff2',webp:'image/webp',png:'image/png',jpg:'image/jpeg',ico:'image/x-icon'};
function embed(file) {
  return 'data:'+mime[extension(file)]+';base64,'+readFileSync(join(location,file)).toString('base64');
}
// Keep the inline reading path and the enhanced reader on one content register.
const resume=load('Resume.txt');
writeFileSync(join(location,'assets/Resume.txt'),resume);
const fragments = {
  programs:load('apps/programs.html'),appwindow:load('apps/window.html'),music:load('apps/music.html'),
  paper:load('chapters/paper.html'), contact:load('chapters/contact.html'),
  articles:renderArticles(), archive:load('chapters/archive.html'), operations:renderOperations(),
  lab:load('lab/template.html'), community:load('community/template.html')
};
let index=load('shell.html');
for (const [slot,markup] of Object.entries(fragments)) {
  const marker='<!-- '+slot+' -->';
  if (!index.includes(marker)) throw new Error('Missing section '+slot);
  index=index.replace(marker,()=>markup);
}
// Plain text supplied by the owner must survive exactly, even if it contains
// an old address, a theme token, or one of the names in the asset register.
if(!index.includes('<!-- resume -->')||!index.includes('<!-- tracks -->'))throw Error('Missing resume or tracks slot');
index=applySettings(index)
  .replace('<!-- tracks -->',()=>playlist())
  .replace('<!-- resume -->',()=>resume.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'));
writeFileSync(join(location,'index.html'), index);
let html=index.replace(/data-song="(assets\/[^"]+)"/g,(_,src)=>'data-song="'+embed(decodeURIComponent(src))+'"')
  .replace(/<link rel="preload" [^>]+>/g,'')
  .replace(/(href|content)="(assets\/[^"]+)"/g,(_,attr,path)=>attr+'="'+embed(path)+'"')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,path)=>'<style>'+load(path)+'</style>')
  .replace(/<script src="([\w.\/-]+\.js)"><\/script>/g,(_,p)=>'<script>'+load(p)+'</script>')
  .replace(/url\((assets\/[^)]+)\)/g,(_,file)=>'url('+embed(file)+')')
  .replace(/src="(assets\/[^"]+)"/g,(_,file)=>'src="'+embed(file)+'"');
const licenses=readdirSync(join(location,'licenses')).map(name=>load('licenses/'+name)).join('\n');
html=html.replace('</body>','<script type="text/plain" id="font-notices">\n'+licenses+'\n</script>\n</body>');
const out=resolve(process.argv[2] || 'First-PC.html');
if(!out.endsWith('.html') || [join(location,'index.html'),join(location,'shell.html')].includes(out)) throw new Error('Choose a separate HTML output file');
writeFileSync(out,html);
console.log('Packed',out,html.length);
