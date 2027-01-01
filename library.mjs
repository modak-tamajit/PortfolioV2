// The settings and audio folder are read at build time, never by a server API.
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const folder=fileURLToPath(new URL('assets/',import.meta.url));
export const settings=JSON.parse(readFileSync(join(folder,'site.json'),'utf8').replace(/^\uFEFF/,''));
export const audioTypes={mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',opus:'audio/ogg',aac:'audio/aac',flac:'audio/flac'};
export function escapeText(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
export const extension=name=>name.split('.').at(-1).toLowerCase();
export function tracks(config=settings.music,dir=join(folder,'music')){
  const files=readdirSync(dir,{withFileTypes:true}).filter(f=>f.isFile()&&!f.name.startsWith('.')&&Object.hasOwn(audioTypes,extension(f.name)))
    .map(f=>f.name).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  const list=config.tracks.length?config.tracks:files.map(file=>({file}));
  if(!list.length && config.demoWhenEmpty)return [{src:'assets/disc-demo.mp3',title:'Rain at the Window',artist:'First PC · Original instrumental'}];
  return list.map(item=>{
    if(!files.includes(item.file))throw Error('Missing or unsupported audio in assets/music: '+item.file);
    const parts=item.file.replace(/\.[^\.]+$/,'').replace(/^\d+\s*[-_. ]+\s*/,'').split(' - ');
    const artist=parts.length>1?parts.shift():config.artist;
    return {src:'assets/music/'+encodeURIComponent(item.file).replace(/'/g,'%27'),artist:item.artist||artist,title:item.title||parts.join(' - ')};
  });
}
export function applySettings(html,config=settings){
  const {profile:p,desk:d,images:i,links:l}=config;
  for(const key of ['accent','base','white','soft','ice']){
    if(!/^#[0-9a-f]{6}$/i.test(config.theme[key]))throw Error('Use a six-digit hex colour for theme.'+key);
  }
  const topics={'Professional opportunities':'opportunities','Developer communities':'community','Engineering collaborations':'collaboration','Hello Tamajit':'hello'};
  function draft(_,subject){
    const name=decodeURIComponent(subject);
    const text=config.drafts[topics[name]];
    if(typeof text!=='string'||!text.trim())throw Error('Check the email draft for '+name);
    const body=('Hi '+p.firstName+',\n\n'+text.trim()+'\n\nBest,\n[Your name]').replace(/\r?\n/g,'\r\n');
    return '?subject='+encodeURIComponent(name==='Hello Tamajit'?'Hello '+p.firstName:name)+'&amp;body='+encodeURIComponent(body)+'"';
  }
  const substitutions={
    'windows-xp.jpg':d.wallpaper,'portrait.webp':i.portrait,'off-campus.webp':i.journal,'desk.webp':i.desk,
    'ambika-125.jpg':i.sweets,'monogram.svg':i.favicon,'social.jpg':i.social,
    'maxpayne.ico':d.icons.maxpayne,'igi.png':d.icons.igi,'hitman.jpg':d.icons.hitman,'luxor.jpg':d.icons.luxor
  };
  for(const name of Object.values(substitutions))if(!/^[\w.-]+\.(?:jpg|png|webp|svg|ico)$/i.test(name))throw Error('Use a simple image filename in assets/site.json: '+name);
  for(const link of [p.github,p.linkedin,l.sweets,l.enquiry])if(new URL(link).protocol!=='https:')throw Error('Links must use HTTPS');
  if(!/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(p.email))throw Error('Check profile.email in assets/site.json');
  new Intl.DateTimeFormat('en',{timeZone:p.timezone});
  return html.replace(/assets\/([\w.-]+\.(?:jpg|png|ico|webp|svg))\b/g,(_,file)=>'assets/'+(substitutions[file]||file))
    .replaceAll('modaktamajit999@gmail.com',p.email)
    .replace(/\?subject=([^"&]+)"/g,draft)
    .replaceAll('href="https://github.com/modak-tamajit"','href="'+escapeText(p.github)+'"')
    .replaceAll('href="https://www.linkedin.com/in/modak-tamajit/"','href="'+escapeText(p.linkedin)+'"')
    .replaceAll('href="https://www.maaambikasweets.live/"','href="'+escapeText(l.sweets)+'"')
    .replaceAll('href="https://github.com/modak-tamajit/Maa-Ambika-Sweets"','href="'+escapeText(l.enquiry)+'"')
    .replace(/\{\{(profile|desk|music|theme)\.(\w+)\}\}/g,(_,group,key)=>{
      const v=config[group][key];
      if(typeof v!=='string')throw Error('Check '+group+'.'+key+' in assets/site.json');
      return escapeText(v);
    });
}
export function playlist(items=tracks()){
  return items.map(({src,title,artist},i)=>'<button type="button" data-song="'+src+'"><small>'+String(i+1).padStart(2,'0')+'</small><span>'+escapeText(title)+'</span><i>'+escapeText(artist)+'</i></button>').join('\n');
}
