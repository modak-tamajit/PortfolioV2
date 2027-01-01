import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn, spawnSync} from 'node:child_process';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';

import {tracks,audioTypes,extension} from './library.mjs';
const preview = fileURLToPath(new URL('preview.mjs', import.meta.url));
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');

async function start(t, ...args) {
  const child = spawn(process.execPath, [preview, '0', ...args], {stdio:['ignore','pipe','inherit']});
  t.after(() => child.kill());
  for await (const line of createInterface({input:child.stdout})) {
    const address = line.match(/^Preview at (http:\/\/127\.0\.0\.1:\d+\/)$/);
    if (address) return (path = '', method = 'GET', headers) => fetch(address[1] + path, {method,headers});
  }
  throw new Error('Preview did not start');
}

test('private preview serves the built page and its public assets', async t => {
  const get = await start(t);
  const page = await get('?preview');
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('x-robots-tag'), 'noindex');
  const html = await page.text();
  assert.ok(html === read('index.html'), 'Preview must serve index.html by default');
  for(const {src} of tracks()){
    const res=await get(src);
    assert.equal(res.status,200);
    assert.equal(res.headers.get('content-type'),audioTypes[extension(src)]);
    const recording=readFileSync(new URL(src,import.meta.url));
    assert.ok(Buffer.from(await res.arrayBuffer()).equals(recording));
    const part=await get(src,'GET',{Range:'bytes=0-3'});
    assert.equal(part.status,206);
    assert.ok(Buffer.from(await part.arrayBuffer()).equals(recording.subarray(0,4)));
    assert.equal((await get(src,'GET',{Range:'bytes='+recording.length+'-'})).status,416);
  }
  const files = new Set(['scene.min.js','assets/social.svg','assets/monogram.svg']);
  for (const match of html.matchAll(/(?:src|href)="([\w./-]+\.(?:css|js|webp|jpg|png|ico|svg))"/g)) files.add(match[1]);
  for (const match of read('site.css').matchAll(/url\((assets\/[^)]+)\)/g)) files.add(match[1]);
  const mime = {js:'text/javascript', css:'text/css', webp:'image/webp', jpg:'image/jpeg',
    png:'image/png', ico:'image/x-icon', svg:'image/svg+xml', woff2:'font/woff2'};
  for (const path of files) {
    const res = await get(path, 'HEAD');
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get('content-type').split(';')[0], mime[path.split('.').pop()], path);
    assert.ok(Number(res.headers.get('content-length')) > 0, path);
    assert.equal(await res.text(), '');
  }
});

test('missing routes and private files lead to the 404 page and recovery links', async t => {
  const get = await start(t);
  for (const path of ['gone/nested', 'assets/%2e%2e%2fpackage.json', 'shell.html', 'preview.mjs', 'node_modules/three/package.json', 'README.md']) {
    const res = await get(path);
    assert.equal(res.status, 404, path);
    const body = await res.text();
    assert.equal(body, read('404.html'));
    for (const section of ['work', 'contact']) assert.ok(body.includes('href="/#' + section + '"'));
    assert.match(body, /name="robots" content="noindex"/);
  }
  assert.equal((await get('', 'POST')).status, 405);
});

test('the optional standalone preview serves the same bytes as the portable export', async t => {
  const get = await start(t, 'First-PC.html');
  const response = Buffer.from(await (await get()).arrayBuffer());
  assert.ok(response.equals(readFileSync(new URL('First-PC.html', import.meta.url))));
  const other = spawnSync(process.execPath, [preview, '0', '../package.json'], {timeout:3000, encoding:'utf8'});
  assert.equal(other.status, 1);
  assert.match(other.stderr, /Choose index\.html or First-PC\.html/);
});
