(() => {
  'use strict';
  const canvas = document.getElementById('lake');
  if (!canvas) return;
  const display = canvas.getContext('2d', {alpha:false});
  if (!display) return;

  // Draw at half resolution so the pixel grid survives both the CRT and its close-up.
  const W = 240, H = 170, horizon = 100, sunX = 154, sunY = 65;
  const buffer = document.createElement('canvas');
  buffer.width = W;
  buffer.height = H;
  canvas.width = 2 * W;
  canvas.height = 2 * H;
  canvas.style.imageRendering = 'pixelated';
  display.imageSmoothingEnabled = false;
  const ctx = buffer.getContext('2d', {alpha:false});
  const frame = ctx.createImageData(W, H);
  const sky = new Uint32Array(W * H);
  const landscape = new Uint32Array(W * H);
  const shore = new Uint32Array(W * H);
  const scene = new Uint32Array(W * H);
  let pixels = sky;
  let seed = 706;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const clamp = x => Math.min(1, Math.max(0, x));
  const blend = (a, b, t) => {
    const s = 1 - t;
    return (((a >> 16) * s + (b >> 16) * t) << 16) |
      ((((a >> 8) & 255) * s + ((b >> 8) & 255) * t) << 8) |
      ((a & 255) * s + (b & 255) * t);
  };
  function plot(x, y, color) {
    if (x >= 0 && y >= 0 && x < W && y < H) pixels[y * W + x] = color;
  }
  function line(x, y, length, color) {
    if (y < 0 || y >= H || x >= W || x + length <= 0) return;
    pixels.fill(color, y * W + Math.max(x, 0), y * W + Math.min(W, x + length));
  }

  // A few dithering levels soften the transition between twilight and solar bloom.
  const stops = [[0,0x070d3b],[23,0x173987],[41,0x355ac3],[59,0x9078d1],
    [75,0xec8eac],[92,0xffbe86],[100,0xffdb9a]];
  for (let y = 0; y < horizon; y++) {
    const index = stops.findIndex(stop => stop[0] > y);
    const [lo, a] = stops[index - 1], [hi, b] = stops[index];
    for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - sunX, y - sunY);
      const stipple = ((x ^ y) & 1) * .85 + rand() * .6;
      const blue = blend(a, b, clamp((y + stipple - lo) / (hi - lo)));
      const bloom = clamp((82 - d + stipple) / 61);
      const glow = blend(blue, 0xff9965, bloom * bloom * .98);
      const disk = blend(0xfffee0, 0xffac43, clamp((y - 45) / 43));
      plot(x, y, d < 23.5 ? disk : blend(glow, 0xffc563, clamp((31 - d) / 9) * .7));
    }
  }
  const stars = Array.from({length:112}, () => ({
    x:Math.floor(rand() * W), y:Math.floor(rand() * 47), phase:rand() * 6.28
  }));
  const clouds = [[28,33,55],[62,38,42],[130,27,28],[213,35,45],[204,46,38],
    [126,61,30],[177,74,39],[102,53,34],[142,80,19]].map(([x,y,width]) => {
    const strips = [];
    for (let i = 0; i < width / 3; i++) {
      const h = Math.floor(rand() * width / 11);
      strips.push([Math.floor((rand() - .5) * width * .88), -h,
        Math.ceil((.07 + rand() * .42) * width), h === 0 ? .94 : .37]);
    }
    return {x, y, strips, speed:.35 + rand() * .45};
  });
  function atmosphere(t) {
    for (const {x,y,phase} of stars) {
      const alpha = (.55 + .27 * Math.sin(t * 1.35 + phase)) * (1 - y / 60);
      const p = y * W + x;
      pixels[p] = blend(sky[p], 0xe8f8ff, alpha);
      if (phase < .28 && y < 30) {
        plot(x,y,0xe6fbff);
        for (const i of [-1,1,-W,W]) if (p + i >= 0) pixels[p+i] = blend(sky[p+i],0xbce9ff,alpha * .54);
      }
    }
    for (const cloud of clouds) {
      const x = Math.floor((cloud.x + 55 + t * cloud.speed) % (W + 110)) - 55;
      const tint = cloud.y > 48 ? 0xffac82 : 0xffadcf;
      for (const [dx,dy,length,strength] of cloud.strips) {
        const k = cloud.y > 48 ? .83 : .32;
        const row = (cloud.y + dy) * W;
        for (let u = Math.max(0,x + dx); u < Math.min(W,x + dx + length); u++)
          pixels[row + u] = blend(sky[row + u], tint, k * strength);
      }
    }
    // Three swifts travel between the peaks, each in a different wing beat.
    for (const [offset,height] of [[0,0],[-8,3],[-15,-2]]) {
      const x = Math.floor((137 + t * 3.8) % (W + 35)) - 7 + offset;
      const y = 46 + height + Math.round(Math.sin(t * .53 + offset) * 1.6);
      const wing = Math.sin(t * 5 + offset) > .2 ? 0 : 1;
      plot(x, y, 0x151432);
      plot(x-1, y-1, 0x151432);
      plot(x+1, y-1, 0x151432);
      plot(x-2, y-1-wing, 0x151432);
      plot(x+2, y-1-wing, 0x151432);
    }
  }

  // Fractured ridgelines and facets. Light strikes the slopes facing the sun.
  function contour(points, roughness) {
    const heights = new Int16Array(W);
    let j = 1, noise = 0;
    for (let x = 0; x < W; x++) {
      if (x > points[j][0]) j++;
      const [x0,y0] = points[j-1], [x1,y1] = points[j];
      noise = .62 * noise + (rand() - .5) * roughness;
      heights[x] = Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0) + noise);
    }
    return heights;
  }
  function range(points, shadow, sunlit, haze, snowline) {
    const top = contour(points, 2.4);
    for (let x = 0; x < W; x++) {
      const facing = Math.sign(sunX - x);
      const distance = Math.abs(x - sunX);
      for (let y = top[x]; y < horizon; y++) {
        const depth = y - top[x];
        const dx = Math.floor(depth * .54 + Math.sin(y * .61 + x * .08) * 1.6 + rand() * 1.3);
        const u = Math.max(3,Math.min(W-4,x - facing * dx));
        const slope = (top[u+3] - top[u-3]) * facing;
        const highlight = slope > 2 ? .93 : slope > -1 ? .54 : .1;
        const snow = y < snowline - depth * 1.32 - 5 * Math.sin(x * .73 + y * .49)
          + Math.min(2, slope) * .95 + rand() * 2;
        let color = snow ? blend(0x4951a6,0xffbc9b,highlight) :
          blend(shadow,sunlit,highlight * clamp(1 - depth / 27));
        color = blend(color,haze,clamp((y - 69) / 36) * .5);
        plot(x,y,blend(color,0xff986a,clamp(1 - distance / 55) ** 2 * .8));
      }
    }
  }
  pixels = landscape;
  range([[0,62],[55,54],[79,64],[98,54],[112,70],[122,62],[135,79],[143,77],
    [151,85],[160,80],[165,82],[180,65],[185,71],[198,55],[219,69],[239,49]],
    0x675cb2,0xc98eba,0xff94aa,0);
  range([[0,60],[20,41],[32,49],[42,57],[60,40],[68,51],[73,49],[87,66],[95,61],
    [107,76],[116,73],[130,86],[138,84],[153,94],[170,84],[176,85],[198,65],
    [204,69],[219,46],[239,59]],0x232781,0x7860b9,0xbf73c4,63);

  function pine(x, base, height, color, tip) {
    const top = base - height;
    for (let y = top; y <= base; y++) {
      const d = y - top;
      const span = Math.ceil(.225 * d * (.68 + rand() * .32));
      const slope = Math.max(1, Math.floor(d / 14));
      line(x - Math.floor(d / 80),y,1 + Math.floor(d / 40),color);
      if (d > height * .91 || rand() < .16) continue;
      for (const dir of [-1,1]) {
        const size = Math.round(span * (.55 + rand() * .62));
        for (let j = 1; j <= size; j++) {
          const yy = y + Math.floor(.47 * j + rand() * Math.min(3,slope));
          plot(x + j * dir,yy,dir === Math.sign(sunX-x) && j === size && rand() < .14 ? tip : color);
          if (j < size) plot(x + j * dir,yy+1,color);
        }
      }
    }
  }
  function forest(points, color, size) {
    const top = contour(points,1);
    for (let x = 0; x < W; x++) {
      if (top[x] >= horizon) continue;
      for (let y=top[x]; y<horizon; y++) plot(x,y,color);
      if (rand() < .6) pine(x,top[x],Math.ceil(rand()*size),color,color);
    }
  }
  forest([[0,60],[32,67],[68,84],[81,81],[116,94],[138,99],[155,102],
    [179,95],[199,91],[239,65]],0x35358c,3);
  forest([[0,68],[46,82],[67,91],[118,101],[180,105],[211,89],[239,77]],0x171e62,6);

  // The cabin and pine silhouettes sit in front of their own lake reflections.
  pixels = shore;
  for (let y = 96; y <= 109; y++) {
    const right = 76 + Math.min(32, (y - 96) * 3) - Math.max(0, y - 106) * 5;
    line(0,y,right, y === 108 ? 0x222060 : 0x0c1449);
  }
  for (let x=0; x<=83; x+=2) pine(x,100,Math.floor(7+rand()*16),0x0b1242,0x44448d);
  for (let x=100; x<107; x+=3) pine(x,105,Math.floor(6+rand()*8),0x111342,0x545495);
  for (let y=97; y<105; y++) line(84,y,15,0x25133e);
  for (let i=0; i<7; i++) {
    line(88-i,91+i,7+2*i,0x0a0e36);
    line(89+i,91+i,6,i===0?0xe7816a:0x343478);
    plot(94+i,91+i,0xce7767);
  }
  for (let y=90; y<96; y++) line(94,y,2,0x0a0e36);
  for (const x of [86,91,95]) {
    for (let y=99;y<=102;y++) line(x,y,2,y===99?0xff832d:0xffdb65);
    line(x-1,103,4,0x9f4250);
  }
  line(89,95,2,0xffc75b);
  line(100,106,15,0x16103d);
  for (const x of [106,113]) for(let y=105;y<111;y++) plot(x,y,0x16103d);
  for (let x = 0; x < W; x++) {
    const y0 = Math.floor(Math.min(126 + x * .69, 129 + (W - x) * .98) + rand() * 4);
    for (let y=y0; y<H; y++) plot(x,y,0x070b2b);
  }
  for (const [x,y,h] of [[8,142,119],[20,143,82],[33,155,76],[44,164,50],[55,168,29],
    [64,171,17],[239,143,116],[226,151,83],[216,160,60],[204,170,35],[193,170,19]])
    pine(x,y,h,0x060b29,0x24266a);

  const waves = Array.from({length:940}, () => ({
    x:rand()*W, z:Math.floor(rand()*(H-horizon)), phase:rand()*6.28, width:rand()
  }));
  const ripples = [];
  function water(t) {
    for (let z = 0; z < H-horizon; z++) {
      const depth = z / (H-horizon);
      const sway = Math.sin(z * 2.31 + t * 1.9) * (1 + 4*depth);
      const back = Math.round(horizon - 1 - z * .84 + sway);
      const spread = 16 + depth * 22;
      const surface = depth < .42 ? blend(0x9886dd,0x2058d9,depth/.42) :
        blend(0x2058d9,0x0a1c70,(depth-.42)/.58);
      for (let x=0; x<W; x++) {
        const ref = landscape[Math.min(horizon-1,back) * W + Math.max(0,Math.min(W-1,x+Math.round(sway)))];
        const d = Math.abs(x - sunX - sway);
        const glow = clamp(1 - d/spread);
        const glint = Math.sin(z*1.12 + t*2.3 + Math.sin(x*.36+z+t*.7) * 1.4);
        let c = ref ? blend(ref,surface,.34+depth*.38) : surface;
        if (d < 64) c = blend(c,0xff818b,clamp(1-d/64) * (.95-.7*depth));
        if (glow > 0 && glint + glow * 1.4 - depth*.7 > .73)
          c = blend(0xff7061,0xffed88,glow*(1-.5*depth));
        plot(x,horizon+z,c);
      }
    }
    for (const w of waves) {
      const k = Math.sin(t * 1.8 + w.phase);
      const x = Math.floor(w.x + k * 2), y = horizon + w.z;
      const d = Math.abs(x - sunX);
      const length = Math.floor((1 + w.z / 9) * w.width * (k + 1.45));
      const light = d < 15 + w.z*.28 && w.phase > 2;
      const tint = light ? 0xffcf6b : w.width > .48 ? 0x131c74 : 0x63cfff;
      const amber = x >= 86 && x <= 97 && w.z < 28 && k > .15;
      line(x,y,length,blend(pixels[y*W+Math.max(0,x)],amber?0xffaf39:tint,amber?.94:light?.7:.48));
    }
    for (const r of ripples) {
      const age = t - r.time;
      if (age > 1.5) continue;
      const width = 5 + age * 18;
      for (let dx=-Math.floor(width); dx<=width; dx++) {
        const h = Math.round(Math.sqrt(width*width - dx*dx) * .24);
        const x = r.x + dx;
        for (const y of [r.y+h,r.y-h]) {
          if (x>=0 && x<W && y>=horizon && y<H)
            plot(x,y,blend(pixels[y*W+x],0x9adfff,(1-age/1.5)*.6));
        }
      }
    }
  }
  function render(t) {
    pixels = scene;
    scene.set(sky);
    atmosphere(t);
    water(t);
    const rgba = frame.data;
    for (let i=0, j=0; i<scene.length; i++,j+=4) {
      const x = i % W;
      let color = shore[i] || landscape[i] || scene[i];
      if (x < 70) color = blend(color,0x05092c,(70-x)*.0075);
      rgba[j] = color >> 16;
      rgba[j+1] = (color >> 8) & 255;
      rgba[j+2] = color & 255;
      rgba[j+3] = 255;
    }
    ctx.putImageData(frame,0,0);
    display.drawImage(buffer,0,0,canvas.width,canvas.height);
  }

  const root = document.documentElement;
  let visible = !('IntersectionObserver' in window);
  let id = 0, last = 0, next = 0, elapsed = 0;
  function animate(now) {
    if (now >= next) {
      if (last) elapsed += Math.min(.12, (now-last)/1000);
      last = now;
      next = Math.max(now, next + 1000 / 15);
      render(elapsed);
    }
    id = requestAnimationFrame(animate);
  }
  function sync() {
    const state = root.dataset;
    const active = state.wallpaper === 'lake' && visible && !document.hidden && state.motion !== 'off' &&
      state.screen !== 'work' && state.power !== 'off';
    if (active && !id) {
      last = 0;
      next = performance.now() + 1000 / 15;
      id = requestAnimationFrame(animate);
    } else if (!active && id) {
      cancelAnimationFrame(id);
      id = 0;
    }
  }
  function ripple(event) {
    if (!id || (ripples.length && elapsed - ripples[ripples.length-1].time < .3)) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) * W / rect.width);
    const y = Math.floor((event.clientY - rect.top) * H / rect.height);
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    ripples.push({x, y:y<horizon ? horizon+7+Math.floor((horizon-y)*.21) : y, time:elapsed});
    if (ripples.length > 5) ripples.shift();
  }
  render(0);
  canvas.parentElement.addEventListener('pointermove',ripple,{passive:true});
  canvas.parentElement.addEventListener('pointerdown',ripple,{passive:true});
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-motion','data-screen','data-power','data-wallpaper']});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[entries.length-1].isIntersecting;
      sync();
    }).observe(canvas);
  }
  sync();
})();
