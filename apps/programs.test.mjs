import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {tracks,playlist,applySettings,settings} from '../library.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('music discovery sorts numbered tracks, escapes filenames, and supports an explicit album',t=>{
  const dir=mkdtempSync(join(tmpdir(),'cd-folder-'));
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  const config={tracks:[],artist:'My collection',demoWhenEmpty:false};
  assert.deepEqual(tracks(config,dir),[]);
  assert.equal(tracks({...config,demoWhenEmpty:true},dir)[0].src,'assets/disc-demo.mp3');
  for(const file of ['10. Rain #2.MP3','02 - Singer - Sky & Sea.m4a','notes.txt','cover.jpg','.hidden.mp3'])writeFileSync(join(dir,file),'');
  const results=tracks(config,dir);
  assert.equal(results.length,2);
  assert.equal(results[0].title,'Sky & Sea');
  assert.equal(results[0].artist,'Singer');
  assert.equal(results[1].artist,'My collection');
  assert.equal(results[1].src,'assets/music/10.%20Rain%20%232.MP3');
  assert.match(playlist(results),/Sky &amp; Sea/);
  config.tracks=[{file:'10. Rain #2.MP3',artist:'A & B',title:'One <two>'}];
  assert.equal(tracks(config,dir).length,1);
  assert.match(playlist(tracks(config,dir)),/One &lt;two&gt;/);
  config.tracks=[{file:'../no.mp3'}];
  assert.throws(()=>tracks(config,dir),/Missing/);
});
test('My Music and the player use local audio, with no provider or file picker',()=>{
  const page=read('../index.html'),portable=read('../First-PC.html');
  assert.doesNotMatch(read('music.js')+read('music.html'),/iframe|type="file"|youtube|data-video/i);
  for(const name of ['walkman-hit','wm-toggle','wm-timeline'])assert.ok(page.includes(name));
  assert.ok(!page.includes('<!-- tracks -->'));
  assert.doesNotMatch(page,/wallet-hit|CD folder|CD wallet/i);
  const embedded=Array.from(portable.matchAll(/data-song="data:audio\/[\w+-]+;base64,([^"]+)"/g),m=>m[1]);
  const songs=tracks();
  assert.equal(embedded.length,songs.length);
  for(const [i,song] of songs.entries()){
    assert.ok(page.includes('data-song="'+song.src+'"'));
    assert.ok(Buffer.from(embedded[i],'base64').equals(readFileSync(new URL('../'+song.src,import.meta.url))));
  }
});
test('settings interpolate escaped text and validate links, images and timezone',()=>{
  const custom=structuredClone(settings);
  custom.desk.owner='Me & You';
  assert.equal(applySettings('{{desk.owner}}',custom),'Me &amp; You');
  assert.throws(()=>applySettings('',{...custom,links:{...custom.links,sweets:'http://example.org'}}),/HTTPS/);
  assert.throws(()=>applySettings('',{...custom,images:{...custom.images,desk:'../secret.jpg'}}),/filename/);
  assert.throws(()=>applySettings('',{...custom,profile:{...custom.profile,timezone:'nowhere'}}),RangeError);
});
test('programs, text résumé, games and the player survive offline packaging',()=>{
  const html=read('../index.html'),offline=read('../First-PC.html');
  for(const name of ['paint','mines','solitaire','programs','music']){
    for(const ext of ['css','js'])assert.ok(offline.includes(read(name+'.'+ext)),name+'.'+ext);
  }
  const cv=read('../Resume.txt').trim();
  assert.ok(cv.length>0,'Resume.txt must contain text');
  assert.equal(read('../assets/Resume.txt'),read('../Resume.txt'));
  const encoded=offline.match(/href="data:text\/plain;charset=utf-8;base64,([^"]+)" download="Resume.txt"/);
  assert.equal(Buffer.from(encoded[1],'base64').toString('utf8'),read('../Resume.txt'));
  assert.doesNotMatch(cv,/\+91|84\/84|N\.E\.X\.U\.S|[A-Z]:\\Users/i);
  assert.equal(html.split('<template id="resume-source">')[1].split('</template>')[0].trim().replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'),cv);
  assert.doesNotMatch(offline,/<iframe|<audio\b/);
});
