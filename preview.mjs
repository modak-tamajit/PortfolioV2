import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
const port=Number(process.argv[2]||4895);
const preview=process.argv[3]||'First-PC.html';
createServer((req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname;
  if(path!=='/'||req.method!=='GET'){res.writeHead(404).end();return;}
  try{
    const bytes=readFileSync(preview);
    res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'});
    res.end(bytes);
  }catch{res.writeHead(503).end('Run node build.mjs first.')}
}).listen(port,'127.0.0.1',()=>console.log('Preview at http://127.0.0.1:'+port+'/'));
