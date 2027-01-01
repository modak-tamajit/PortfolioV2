import {createServer} from 'node:http';
import {readFileSync, readdirSync} from 'node:fs';
import {readFile,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {extname} from 'node:path';
import {audioTypes} from './library.mjs';

const port = Number(process.argv[2] ?? 4895);
const home = process.argv[3] ?? 'index.html';
if (!['index.html', 'First-PC.html','models/still.html'].includes(home)) {
  throw new Error('Choose index.html or First-PC.html as the preview.');
}
const mime = {
  ...Object.fromEntries(Object.entries(audioTypes).map(([k,v])=>['.'+k,v])),
  '.txt':'text/plain; charset=utf-8', '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.woff2':'font/woff2',
  '.jpg':'image/jpeg', '.png':'image/png', '.webp':'image/webp',
  '.ico':'image/x-icon', '.svg':'image/svg+xml'
};

// Only paths from the built page and public assets may resolve to files.
// Include the deferred scene even when it has no script tag on initial load.
const files = new Map();
function register(name) {
  files.set('/' + name, new URL(name, import.meta.url));
}
for (const name of ['index.html', 'First-PC.html', '404.html', 'scene.min.js']) register(name);
const html = readFileSync(files.get('/index.html'), 'utf8');
for (const match of html.matchAll(/(?:href|src)="((?:[\w-]+\/)*[\w.-]+\.(?:css|js))"/g)) register(match[1]);
for (const asset of readdirSync(new URL('assets/', import.meta.url), {withFileTypes:true})) {
  if (asset.isFile() && /^[\w.-]+\.(?:woff2|jpg|png|webp|ico|svg|txt)$/.test(asset.name)) register('assets/' + asset.name);
}
for(const [,src] of html.matchAll(/data-song="(assets\/(?:disc-demo\.mp3|music\/[^"/]+))"/g)){
  const path=decodeURIComponent(src);
  if(!path.includes('\\')&&!path.split('/').includes('..'))register(src);
}
if(home==='models/still.html')register(home);
files.set('/', files.get('/' + home));

const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET','HEAD'].includes(req.method)) {
    res.writeHead(405, {Allow:'GET, HEAD'}).end();
    return;
  }
  const file = files.get(req.url.split('?', 1)[0]) ?? files.get('/404.html');
  try {
    const type=mime[extname(file.pathname).toLowerCase()];
    if(type?.startsWith('audio/')){
      // Let the player seek without buffering an entire album on each request.
      const {size}=await stat(file);
      const range=req.headers.range;
      const match=range?.match(/^bytes=(\d*)-(\d*)$/);
      const start=match?(match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))):0;
      const end=match?.[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1;
      if((range&&!match)||start>end){
        res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;
      }
      const headers={'Accept-Ranges':'bytes','Content-Type':type,'Content-Length':end-start+1};
      if(match)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      res.writeHead(match?206:200,headers);
      if(req.method==='HEAD')res.end();
      else await pipeline(createReadStream(file,{start,end}),res);
      return;
    }
    const bytes = await readFile(file);
    res.writeHead(file === files.get('/404.html') ? 404 : 200, {
      'Content-Type':mime[extname(file.pathname).toLowerCase()], 'Content-Length':bytes.length
    });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    if(res.headersSent)return;
    res.writeHead(503, {'Content-Type':'text/plain; charset=utf-8'}).end('Run node build.mjs first.');
  }
});
server.listen(port, '127.0.0.1', () => console.log('Preview at http://127.0.0.1:' + server.address().port + '/'));
