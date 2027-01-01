// Theatre behind the computer. Texture recipes are deterministic, generated
// once on the CPU. No video, external textures or per-frame texture uploads.
export async function buildRoom(THREE, parent, kit, yieldForInput) {
  const room = new THREE.Group();
  room.name = 'Monsoon evening';
  parent.add(room);

  let seed = 196707;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const compact = typeof window !== 'undefined' && window.innerWidth <= 620;

  function surface(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext('2d');
  }

  function texture(ctx) {
    const map = new THREE.CanvasTexture(ctx.canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }

  function glow(ctx, x, y, w, h, stops) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [p, color] of stops) g.addColorStop(p, color);
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function add(name, geo, mat, x, y, z) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.position.set(x, y, z);
    room.add(mesh);
    return mesh;
  }
  const flat = (map) => new THREE.MeshBasicMaterial({ map, toneMapped: false });

  // Cropped UVs put nearly all available texels in the camera's view.
  async function walnut() {
    const w = compact ? 1024 : 1536;
    const h = compact ? 384 : 576;
    const ctx = surface(w,h);
    const pixels = ctx.createImageData(w,h);
    const data = pixels.data;
    const grain = Float32Array.from({length:8192}, () => random() - .5);
    const knots = new Float32Array(w);
    const curve = new Float32Array(w);
    const curl = new Float32Array(w);
    const fade = new Float32Array(w);
    const reflect = new Float32Array(w);
    const cold = new Float32Array(w);
    const warm = new Float32Array(w);
    // Quarter-sawn grain bands with alternating broad and fine striations.
    for (let i=0; i<w; ++i) {
      const x = i/w*12.8-5.4;
      knots[i] = 1/(1+(x+2.95)**2*1.8) + .7/(1+(x-2.12)**2*8);
      curve[i] = Math.sin(x*.93)*.9 + Math.sin(x*7)*.08 + Math.sin(x*22)*.016;
      curl[i] = Math.cos(x*1.5)*1.65+Math.cos(x*4.42)*.17;
      fade[i] = Math.min(1, i/(w*.19), (w-i)/(w*.16));
      reflect[i] = Math.exp(-((x-1.2)**2)*.42);
      cold[i] = Math.exp(-((x-4.35)**2)*.21);
      warm[i] = Math.exp(-((x+2.71)**2)*.71);
    }
    let p=0;
    for(let j=0; j<h; ++j) {
      if(j && j%96===0)await yieldForInput();
      const z = j/h*9.1-6;
      const line = 820+83*z;
      const f = Math.sin(z*3.8);
      const r = Math.cos(z*2.22);
      const k = 12/(1+(z-2.6)**2*19)+19/(1+(z-.87)**2*12);
      const glaze = Math.max(.1,Math.min(1,.71+z*.26));
      const key = (.73+.27*grain[j])*Math.exp(-((z-2.4)**2)*.5);
      const board = .98+.062*Math.sin(z*6.8);
      for(let i=0; i<w; ++i) {
        const v = line+curve[i]*f+curl[i]*r+knots[i]*k;
        const a = grain[(v*2.7)&8191], b = grain[(v*.75)&8191];
        const fibres = 1 + a*.42+b*.32 + grain[(v*.16)&8191]*.2;
        const light = fade[i]*(fibres+(random()-.45)*.29);
        const wax = warm[i]*key*(1+a*.7)*light;
        const blue = (cold[i]*1.3+reflect[i]*.45)*light;
        const base = glaze*board*light;
        data[p++] = 5+base*105+wax*123+blue*11;
        data[p++] = 4+base*54+wax*83+blue*21;
        data[p++] = 3+base*28+wax*34+blue*49;
        data[p++] = 255;
      }
    }
    ctx.putImageData(pixels,0,0);
    ctx.setTransform(w/12.8,0,0,h/9.1,w*5.4/12.8,h*6/9.1);
    // Scuffs only catch the warm light in the foreground.
    ctx.lineCap='round';
    for(let i=0; i<720; ++i){
      const x=random()*8.5-3.6, z=random()*4-.95;
      ctx.strokeStyle=random()<.26?'rgba(255,191,120,.2)':'rgba(24,13,10,.28)';
      ctx.lineWidth=.002+random()*.012;
      ctx.beginPath();
      ctx.moveTo(x,z);
      ctx.lineTo(x+.02+random()**4*.86,z+(random()-.5)*.06);
      ctx.stroke();
    }
    // Baked short-range occlusion keeps the hardware grounded even when
    // shadow mapping is disabled. Points below are in world X/Z coordinates.
    function contact(x,z,rx,rz,opacity) {
      glow(ctx,x,z,rx,rz,[[0,'rgba(0,1,5,'+opacity+')'],[.62,'rgba(0,1,5,'+(opacity*.94)+')'],[1,'rgba(0,1,5,0)']]);
    }
    contact(0,-1.45,3.25,2.91,.78);
    contact(0,-.86,1.91,1.65,.99);
    contact(3.44,-1.94,1.92,3.35,.96);
    contact(-.6,1.61,3.07,1.20,.97);
    contact(2.35,1.66,.62,.81,.98);
    contact(3.52,1.65,.95,.96,.95);
    // Front corners of the keyboard and tower are almost flush to the desk.
    ctx.fillStyle='rgba(2,2,3,.78)';
    ctx.fillRect(-2.78,.83,4.30,1.56);
    ctx.fillRect(2.46,-3.92,1.88,3.74);
    return texture(ctx);
  }

  const wood=await walnut();
  await yieldForInput();
  const walnutVeneer=new THREE.MeshStandardMaterial({
    map:wood,bumpMap:wood,bumpScale:.012,roughness:.79,metalness:.015,
    emissive:0x875c4b,emissiveMap:wood,envMapIntensity:.32
  });
  const trim=new THREE.MeshStandardMaterial({color:0x542a18,roughness:.48,envMapIntensity:.2});
  const steel=new THREE.MeshStandardMaterial({color:0x45434a,metalness:.55,roughness:.45});
  // World-aligned UVs preserve the grain and contact shadows on each level.
  function board(name,left,right,back,front,y,h){
    const w=right-left,d=front-back,x=(left+right)/2,z=(back+front)/2;
    const top=new THREE.PlaneGeometry(w,d);
    const uv=top.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(left+5.4+w*uv.getX(i))/12.8,(3.1-front+d*uv.getY(i))/9.1);
    const plinth=add(name+' edge',kit.round(w+.06,h,d+.06,.036),trim,x,y-h/2-.005,z);
    plinth.receiveShadow=true;
    const face=add(name,top,walnutVeneer,x,y,z);
    face.rotation.x=-Math.PI/2;face.receiveShadow=true;
  }
  board('Computer desk',-3.22,4.61,-5.4,.60,0,.23);
  board('Pull-out keyboard tray',-3.06,4.45,-1.73,2.71,-.70,.16);
  for(const x of [-3.12,4.51]){
    add('Tray runner',kit.round(.10,.49,2.62,.025),trim,x,-.455,-.77);
    add('Steel drawer slide',kit.round(.082,.133,3.49,.015),steel,x,-.774,.66);
    add('Side panel',kit.round(.17,4.9,4.45,.034),trim,x,-3.31,-2.05);
  }
  add('Drawer apron',kit.round(7.67,.25,.12,.042),trim,.695,-.839,2.709);
  add('Recessed pull',kit.round(1.34,.064,.018,.019),steel,.695,-.829,2.772);

  // Laminated edging, the thin dark joint below it, and a drawer pull in relief.
  const seam=new THREE.MeshStandardMaterial({color:0x29120a,roughness:.59});
  const brass=new THREE.MeshStandardMaterial({color:0xad8d69,roughness:.4,metalness:.38});
  for(const dy of [-.071,-.183])add('Edge detail',kit.round(7.8,.012,.022,.004),seam,.695,dy,.633);
  for(const x of [-2.94,4.33]){
    const bolt=add('Tray bolt',new THREE.CylinderGeometry(.038,.038,.019,20),brass,x,-.839,2.778);
    bolt.rotation.x=Math.PI/2;
  }
  add('Pull underside',kit.round(1.37,.054,.084,.016),seam,.695,-.857,2.79);
  add('Pull lip',kit.round(1.37,.048,.093,.013),brass,.695,-.816,2.8);
  // City lights are physically behind the rain texture. Even a small orbit
  // produces visible parallax between the bokeh, the water and the grille.
  function nightSky() {
    const c=surface(1024,640);
    c.fillStyle='#02060d';
    c.fillRect(0,0,1024,640);
    glow(c,570,305,550,320,[[0,'#184e7e'],[.45,'#083055'],[.79,'#06182b'],[1,'#05142700']]);
    glow(c,445,395,365,217,[[0,'#020c1b'],[.54,'#010e1eaf'],[1,'#010e1e00']]);
    // Soft outlines suggest buildings through the defocused lens.
    for(let i=0;i<20;i++){
      const x=90+random()*842, y=265+random()*190;
      const w=32+random()*85;
      const edge=c.createLinearGradient(x,0,x+w,0);
      edge.addColorStop(0,'#000a1600');
      edge.addColorStop(.2,'#00081392');
      edge.addColorStop(.77,'#00071baa');
      edge.addColorStop(1,'#010c1900');
      c.fillStyle=edge;
      c.fillRect(x,y,w,640-y);
      glow(c,x+w*.5,y,w*.49,11,[[0,'#020d1c7a'],[1,'#04071700']]);
    }
    function lamp(x,y,r,cool=true,a=1) {
      c.globalAlpha=a;
      glow(c,x,y,r*5,r*4,[[0,cool?'#67beffbd':'#ffa262cf'],[.4,cool?'#2da5fa47':'#ff7a2440'],[1,cool?'#478eff00':'#ff770000']]);
      glow(c,x,y,r*1.2,r*1.2,[[0,cool?'#d9f2ff':'#fff0db'],[.62,cool?'#86d4ff':'#ffd099'],[.76,cool?'#deeaff':'#ffddb4'],[1,cool?'#a9dfff00':'#ffa76800']]);
      c.globalAlpha=1;
    }
    // The lamps sit just over the monitor in the opening composition.
    for(let i=0;i<70;i++)lamp(150+random()*705,285+random()*200,2+random()*7,random()>.3,.06+random()*.29);
    lamp(283,339,8,false,.94);
    lamp(294,338,4,false,.35);
    lamp(483,326,5,true,.78);
    lamp(642,349,8,true,.89);
    lamp(689,337,4,false,.62);
    lamp(717,313,6,true,.64);
    return texture(c);
  }
  add('Distant city',new THREE.PlaneGeometry(16,10),flat(nightSky()),4,5,-7.2);

  function rain() {
    const w=compact?768:1536, h=w*.625;
    const c=surface(w,h);
    const rng=()=>random()+random()-1;
    c.scale(w/1536,w/1536);
    glow(c,790,384,780,590,[[0,'#1367aa20'],[.7,'#0f54961a'],[1,'#00408700']]);
    // A water bead contains the inverted image of the blue sky and a
    // tiny hard reflection below it. Pre-draw once, then stamp at many sizes.
    const bead=surface(18,28);
    const g=bead.createLinearGradient(9,0,9,28);
    for(const [s,color] of [[0,'#00132500'],[.28,'#001127d0'],[.56,'#02182fe0'],[.78,'#62c6ff'],[.87,'#c8f3ff'],[1,'#0670cb00']])g.addColorStop(s,color);
    bead.fillStyle=g;
    bead.beginPath();
    bead.moveTo(9,1);
    bead.bezierCurveTo(14,3,17,13,17,18);
    bead.bezierCurveTo(17,30,1,30,1,18);
    bead.bezierCurveTo(1,12,4,3,9,1);
    bead.fill();
    bead.fillStyle='#d0ebffbf';
    bead.fillRect(13,10,2,4);
    function stamp(x,y,r,s,a) {
      c.globalAlpha=a;
      c.drawImage(bead.canvas,x-r*.5,y-s,r,s);
    }
    // Thin branching trails with a larger bead at the terminus.
    for(let i=0;i<228;i++){
      let x=random()*1536, y=random()*930;
      const len=4+Math.floor(random()*20);
      const r=1.4+random()*3.5;
      const bright=.23+random()*.58;
      for(let j=0;j<len;j++){
        const d=4+random()*10;
        c.globalAlpha=bright*j/len;
        c.strokeStyle='#349ce2aa';
        c.lineWidth=Math.max(.45, r*.20);
        c.beginPath();
        c.moveTo(x,y);
        y+=d;
        x+=rng()*2;
        c.lineTo(x,y);
        c.stroke();
        if(random()<.66)stamp(x,y,r*.68,d,bright);
      }
      stamp(x,y,r,r*1.66,bright);
    }
    for(let i=0;i<(compact?5300:10800);++i){
      const x=random()*1536,y=random()*960;
      const r=.8+random()**3*3.9;
      stamp(x,y,r,r*(1.1+random()*.74),.19+random()*.73);
    }
    return texture(c);
  }
  await yieldForInput();
  const glass=flat(rain());
  glass.transparent=true;
  glass.depthWrite=false;
  add('Rain on glass',new THREE.PlaneGeometry(12,7.5),glass,4.45,5.5,-5.22);

  // The deep return on the window frame occludes the bright pane at left.
  function boxes(parts) {
    return kit.merge(parts.map(([x,y,z,w,h,d])=>new THREE.BoxGeometry(w,h,d).translate(x,y,z)));
  }
  const wall = new THREE.MeshBasicMaterial({color:0x05080c});
  add('Window recess',boxes([
    [-10.86,5,-5.18,18.72,17,.08],
    [4.5,.32,-5.18,12,2.92,.08],
    [4.5,11.75,-5.18,12,5,.08],
    [15.5,5,-5.18,10,17,.08]
  ]),wall,0,0,0);

  const frame = new THREE.MeshStandardMaterial({color:0x31251b,roughness:.53,metalness:.24,envMapIntensity:.21});
  add('Window jamb',boxes([
    [-1.47,5.4,-5,.30,7.9,.36],
    [4.4,1.82,-5,12.2,.24,.5],
    [4.4,1.62,-4.95,12.4,.18,.76]
  ]),frame,0,0,0);
  const iron=new THREE.MeshStandardMaterial({color:0x131c26,roughness:.39,metalness:.51,envMapIntensity:.29});
  const rails=[];
  const hoops=[];
  for(let i=0;i<7;i++){
    const x=-.78+i*1.77;
    rails.push([x,5.46,-4.89,.083,7.2,.078],[x+.809,5.46,-4.89,.083,7.2,.078]);
    hoops.push(new THREE.TorusGeometry(.405,.035,6,36).translate(x+.405,4.89,-4.89));
  }
  add('Wrought iron bars',boxes(rails),iron,0,0,0);
  add('Forged rings',kit.merge(hoops),iron,0,0,0);
  return room;
}
