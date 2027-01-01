// Classic two-tone Microsoft Internet/Multimedia keyboard (beige + slate wrist rest),
// matching early-2000s two-tone optical mouse and leads. Units are decimetres. +Z is front.
export function buildPeripherals(THREE, parent, kit) {
  const {sin, cos, PI, pow} = Math;
  const root = new THREE.Group();
  root.name = 'Wired desktop set';
  root.position.set(-.32,-.70,0);
  parent.add(root);
  const plastic = (color, roughness = .46, extra = {}) =>
    new THREE.MeshStandardMaterial({color, roughness, metalness: .04, ...extra});

  function add(node, name, geometry, material, x=0, y=0, z=0) {
    const obj = new THREE.Mesh(geometry, material);
    obj.name = name;
    obj.position.set(x,y,z);
    obj.castShadow = true;
    obj.receiveShadow = true;
    node.add(obj);
    return obj;
  }

  function paint(width, height, draw) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }

  function collection() {
    const points=[], triangles=[], shades=[], uv=[];
    function vertex(x,y,z,shade=1) {
      const id=points.length/3;
      points.push(x,y,z);
      shades.push(shade,shade,shade);
      uv.push(.5+x/4.65,.5-z/1.85);
      return id;
    }
    function face(a,b,c,d) {
      triangles.push(a,b,c);
      if (d!==undefined) triangles.push(a,c,d);
    }
    function build() {
      const geo=new THREE.BufferGeometry();
      geo.setIndex(triangles);
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();
      return geo;
    }
    return {vertex,face,build};
  }

  function mould(out, x, z, contours, segments=2, scoop=0) {
    const size=4*(segments+1);
    let previous;
    contours.forEach(([y,width,depth,r,shade],row) => {
      const ring=[];
      for(let corner=0;corner<4;corner++) {
        const cx=x+((corner===0||corner===3)?1:-1)*(width/2-r);
        const cz=z+(corner<2?1:-1)*(depth/2-r);
        for(let i=0;i<=segments;i++) {
          const a=(corner+i/segments)*PI/2;
          ring.push(out.vertex(cx+r*cos(a),y,cz+r*sin(a),shade));
        }
      }
      if (previous) {
        for(let i=0;i<size;i++){
          const k=(i+1)%size;
          out.face(previous[i],ring[i],ring[k],previous[k]);
        }
      }
      if(row===0 || row===contours.length-1) {
        const middle=out.vertex(x,row?y-scoop:y,z,shade);
        for(let i=0;i<size;i++){
          const k=(i+1)%size;
          if(row) out.face(middle,ring[k],ring[i]);
          else out.face(middle,ring[i],ring[k]);
        }
      }
      previous=ring;
    });
  }

  // Sculpted arched slab helper for the classic Microsoft Internet Keyboard shell
  // and its integrated curved slate-gray wrist rest.
  function archedSlab(width, zBackFn, zFrontFn, yBotFn, yTopFn, segX=44, segZ=16, shadeFn=(tx,tz)=>1) {
    const g = collection();
    const row = segX + 1;
    const top = [], bot = [];
    for (let j = 0; j <= segZ; j++) {
      const tz = j / segZ;
      for (let i = 0; i <= segX; i++) {
        const tx = i / segX;
        const x = (tx - .5) * width;
        const z0 = zBackFn(tx), z1 = zFrontFn(tx);
        const z = z0 + (z1 - z0) * tz;
        // Soft edge bevel near front/back/left/right perimeter
        const ex = Math.min(tx, 1 - tx) * 14, ez = Math.min(tz, 1 - tz) * 7;
        const bevel = Math.min(1, Math.min(ex, ez));
        const edgeDrop = (1 - Math.sqrt(Math.max(0, 1 - (1 - bevel) ** 2))) * .042;
        const y0 = yBotFn(tx, tz), y1 = yTopFn(tx, tz) - edgeDrop;
        const s = shadeFn(tx, tz) * (.86 + .14 * bevel);
        top.push(g.vertex(x, y1, z, s));
        bot.push(g.vertex(x, y0, z, s * .65));
      }
    }
    for (let j = 0; j < segZ; j++) {
      for (let i = 0; i < segX; i++) {
        const a = j * row + i, b = a + row;
        g.face(top[a], top[b], top[b+1], top[a+1]);
        g.face(bot[a], bot[a+1], bot[b+1], bot[b]);
      }
    }
    // Stitch perimeter walls
    for (let i = 0; i < segX; i++) {
      g.face(bot[i], top[i], top[i+1], bot[i+1]);
      const e = segZ * row + i;
      g.face(bot[e], bot[e+1], top[e+1], top[e]);
    }
    for (let j = 0; j < segZ; j++) {
      const l = j * row, r = l + segX;
      g.face(bot[l], bot[l+row], top[l+row], top[l]);
      g.face(bot[r], top[r], top[r+row], bot[r+row]);
    }
    return g.build();
  }

  const board = new THREE.Group();
  board.name = 'Microsoft Internet Keyboard';
  board.position.set(-.34, .135, 1.54);
  board.rotation.x = .048;
  root.add(board);

  const beigeBody = plastic(0xe1e2df, .48, {vertexColors:true});
  const wristSlate = plastic(0x5d6772, .56, {vertexColors:true});
  const buttonSlate = plastic(0x535c66, .42);
  const wellGray = plastic(0x6d7176, .74);
  const footDark = plastic(0x3a3e44, .75);

  // Subtle curved chassis top bow + arched side taper like Microsoft Internet Keyboard
  const archTop = tx => {
    const u = tx * 2 - 1;
    return -.93 + .11 * u * u;
  };
  const seamFront = tx => {
    const u = tx * 2 - 1;
    return .625 - .042 * cos(u * PI * .92);
  };
  const wristFront = tx => {
    const u = tx * 2 - 1;
    return 1.07 - .065 * u * u + .02 * cos(u * PI * 1.4);
  };

  // Top light-beige/off-white shell (painted with subtle Microsoft mark + recessed brow lines)
  const shellTex = paint(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e3e4e0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c8cbc9';
    ctx.fillRect(0, 0, w, 12);
    // Subtle dark-gray Microsoft wordmark top-right above numpad
    ctx.fillStyle = '#626b75';
    ctx.font = 'italic bold 20px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Microsoft', w - 62, 74);
    // Tiny label under the 3 lock LEDs
    ctx.fillStyle = '#737b84';
    ctx.font = 'bold 9px Arial, sans-serif';
    ctx.textAlign = 'center';
    ['1', 'A', '↓'].forEach((t, i) => ctx.fillText(t, w - 210 + i * 36, 74));
  });
  const shellMat = shellTex ? plastic(0xffffff, .48, {map:shellTex, vertexColors:true}) : beigeBody;

  const upperGeo = archedSlab(4.56, archTop, seamFront,
    () => -.075,
    (tx, tz) => .042 + (1 - tz) * .018,
    46, 16,
    (tx, tz) => .90 + .10 * (1 - tz)
  );
  add(board, 'Sculpted beige enclosure', upperGeo, shellMat);

  // Integrated dark slate-gray curved wrist rest across the bottom front
  const wristGeo = archedSlab(4.58,
    tx => seamFront(tx) - .03,
    wristFront,
    () => -.078,
    (tx, tz) => .034 - tz * .068 + .012 * Math.sin(tz * PI),
    46, 12,
    (tx, tz) => .92 + .08 * Math.sin(tz * PI)
  );
  add(board, 'Slate-gray wrist rest', wristGeo, wristSlate);

  // Subtle dark groove where beige upper chassis meets slate wrist rest
  const seamPts = [];
  for (let i = 0; i <= 32; i++) {
    const tx = i / 32, x = (tx - .5) * 4.55;
    seamPts.push(new THREE.Vector3(x, .038, seamFront(tx)));
  }
  const seamGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 32, .009, 6, false);
  add(board, 'Wrist rest seam', seamGeo, footDark);

  // Round dark-gray multimedia hotkey buttons on curved top brow (matching user's photo!)
  const hotGeo = new THREE.CylinderGeometry(.044, .052, .024, 18);
  const hotXsLeft = [-1.62, -1.36, -1.10, -.80, -.54, -.28, -.02];
  hotXsLeft.forEach((x, i) => {
    const r = i === 3 ? 1.18 : 1; // slightly larger center button like photo
    const m = add(board, 'Multimedia button', hotGeo, buttonSlate, x, .063, -.77 + (i === 3 ? .01 : 0));
    m.scale.set(r, 1, r);
  });
  // Right-side 3 round buttons above numpad (Mail / Web / Sleep)
  [1.42, 1.66, 1.94].forEach((x, i) => {
    const r = i === 2 ? 1.15 : .95;
    const m = add(board, 'Hotkey button', hotGeo, buttonSlate, x, .060, -.61);
    m.scale.set(r, 1, r);
  });

  // 3 subtle vertical LED indicator dots right of center
  const ledGeo = new THREE.CylinderGeometry(.016, .016, .014, 12);
  const ledOn = plastic(0x88cc44, .32, {emissive:0x66cc22, emissiveIntensity:.9});
  const ledOff = plastic(0x3a423a, .42);
  for (let i = 0; i < 3; i++) {
    add(board, 'Lock LED', ledGeo, i === 0 ? ledOn : ledOff, .72 + i * .22, .058, -.78);
  }

  // Standard 104 ANSI keys placed cleanly inside the upper shell
  const keys = [];
  const pitch = .18, gap = .19;
  const rows = [-.478, -.238, -.048, .142, .332, .512];
  function key(col, row, label, w=1, h=1) {
    keys.push({
      x:(col+w/2-11.5)*pitch, z:rows[row]+(h-1)*gap/2,
      width:w*pitch-.010, depth:h*gap-.014, label, row
    });
  }
  function run(row, start, list) {
    let col = start;
    for (const item of list) {
      const [label, w=1, h=1] = Array.isArray(item) ? item : [item];
      key(col, row, label, w, h);
      col += w;
    }
  }
  key(0,0,'Esc');
  for (let i=0; i<12; i++) key(2+i+(i/4|0)*.5, 0, 'F'+(i+1));
  run(0,15.5,['Print\nScreen','Scroll\nLock','Pause']);
  run(1,0,['~\n`','!\n1','@\n2','#\n3','$\n4','%\n5','^\n6','&\n7','*\n8','(\n9',')\n0','_\n-','+\n=',['Backspace',2]]);
  run(2,0,[['Tab',1.5],...'QWERTYUIOP','{\n[','}\n]',['|\n\\',1.5]]);
  run(3,0,[['Caps Lock',1.75],...'ASDFGHJKL',':\n;','"\n\'',['Enter',2.25]]);
  run(4,0,[['Shift',2.25],...'ZXCVBNM','<\n,','>\n.','?\n/',['Shift',2.75]]);
  run(5,0,[['Ctrl',1.25],['Win',1.25],['Alt',1.25],['',6.25],['Alt',1.25],['Win',1.25],['Menu',1.25],['Ctrl',1.25]]);
  run(1,15.5,['Insert','Home','Page\nUp']);
  run(2,15.5,['Delete','End','Page\nDown']);
  key(16.5,4,'↑');
  run(5,15.5,['←','↓','→']);
  run(1,19,['Num\nLock','/','*','−']);
  run(2,19,['7','8','9',['+',1,2]]);
  run(3,19,['4','5','6']);
  run(4,19,['1','2','3',['Enter',1,2]]);
  run(5,19,[['0',2],'.']);

  const frame = collection(), caps = collection();
  for (const {x, z, width:w, depth:d, row, label} of keys) {
    mould(frame, x, z, [[.046, w+.010, d+.013, .012, 1],[.051, w+.010, d+.013, .012, 1]], 1);
    const top = .136 + [.006, .002, -.002, 0, .004, .007][row];
    mould(caps, x, z, [
      [.048, w, d, .014, .68],
      [.066, w-.004, d-.004, .014, .82],
      [top-.013, w-.022, d-.019, .018, .94],
      [top-.003, w-.030, d-.026, .016, 1],
      [top, w-.042, d-.039, .011, 1]
    ], 2, label === '' ? -.005 : .004);
  }
  add(board, 'Switch plate', frame.build(), wellGray);

  const legends = paint(2048, 768, (ctx, w, h) => {
    const scale = w / 4.65;
    ctx.fillStyle = '#f2f1ec';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#252930';
    ctx.textBaseline = 'middle';
    for (const {x, z, label, width} of keys) {
      if (!label) continue;
      const cx = w / 2 + x * scale, cy = h / 2 + z * scale;
      if (label === 'Win') {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.transform(1, 0, -.16, 1, 0, 0);
        for (const a of [-1, 0]) for (const b of [-1, 0])
          ctx.fillRect(a * 11 + 1, b * 11 + 1, 9, 9);
        ctx.restore();
        continue;
      }
      const lines = label.split('\n');
      const size = lines.length > 1 ? 17 : label.length > 2 ? 15 : label.length === 2 ? 18 : 24;
      ctx.font = 'bold ' + size + 'px Arial, sans-serif';
      ctx.textAlign = width > .2 ? 'left' : 'center';
      const dx = width > .2 ? -(width - .085) * scale / 2 : 0;
      lines.forEach((txt, i) => ctx.fillText(txt, cx + dx, cy + (i - (lines.length - 1) / 2) * 19, (width - .06) * scale));
    }
  });
  const keyMaterial = plastic(legends ? 0xffffff : 0xf2f1ec, .44, {map:legends, vertexColors:true});
  add(board, 'Sculpted keycaps', caps.build(), keyMaterial);

  const feet = kit.round(.30, .076, .13, .022);
  for (const x of [-1.85, 1.85]) add(board, 'Fold-out foot', feet, footDark, x, -.112, -.72);

  // Classic matching two-tone Microsoft IntelliMouse / Wheel Mouse Optical
  // (warm off-white top dome + slate-gray contoured lower grip + ribbed scroll wheel)
  const mouse = new THREE.Group();
  mouse.name = 'Optical mouse';
  mouse.position.set(2.74, 0, 1.62);
  mouse.rotation.y = .05;
  root.add(mouse);
  function curve(z) {
    const t = z / .52;
    const edge = .102 + .038 * (1 - t * t) - .022 * t - .026 * Math.cos((t + .1) * PI);
    const half = .315 * pow(Math.max(.0001, 1 - t * t), .39) * (1 - .07 * cos(PI * t) + .06 * t);
    const height = (.235 + .095 * t) * pow(Math.max(.0001, 1 - t * t), .68);
    return {half, edge, height};
  }
  function crown(x, z) {
    const {half, edge, height} = curve(z);
    return edge + height * pow(Math.max(0, 1 - (x / half) ** 2), .42);
  }
  const shell = collection(), skirt = collection();
  const n = 42, m = 28;
  for (let j = 0; j <= n; j++) {
    const z = .52 * sin(PI * (j / n - .5));
    const {half, edge, height} = curve(z);
    for (let i = 0; i <= m; i++) {
      const theta = PI * (i / m - .5);
      const x = half * sin(theta);
      const y = edge + height * pow(cos(theta), .84);
      shell.vertex(x, y, z, .88 + .12 * cos(theta));
      const p = pow(cos(theta), .48);
      skirt.vertex(x * (1 - .06 * p), .012 + (edge - .012) * (1 - p), z * (1 - .04 * p), .88);
      if (i < m && j < n) {
        const a = j * (m + 1) + i, b = a + m + 1;
        shell.face(a, b, b + 1, a + 1);
        skirt.face(a, a + 1, b + 1, b);
      }
    }
  }
  add(mouse, 'Pearl-white mouse shell', shell.build(), plastic(0xe4e5e2, .32, {vertexColors:true, metalness:.06}));
  add(mouse, 'Slate-gray mouse grip', skirt.build(), plastic(0x5d6772, .54));

  function tube(points, radius, segments) {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(path, segments, radius, 7, false);
  }
  const seams = [];
  for (const side of [-1, 1]) {
    const profile = [];
    for (let i = 0; i <= n; i++) {
      const z = .52 * sin(PI * (i / n - .5)), {half, edge} = curve(z);
      profile.push([side * half, edge, z]);
    }
    seams.push(tube(profile, .0055, n));
  }
  const split = [], rim = [];
  for (let i = 0; i <= 36; i++) {
    const z = -.52 * cos(PI * .5 * i / 36);
    split.push([0, crown(0, z), z]);
    const x = curve(0).half * sin(PI * (i / 36 - .5));
    rim.push([x, crown(x, 0), 0]);
  }
  seams.push(tube(split, .006, 36), tube(rim, .0046, 36));
  add(mouse, 'Button seams', kit.merge(seams), plastic(0x454c54, .65));

  const wheelZ = -.25;
  const wheelY = crown(0, wheelZ) - .040;
  const socket = new THREE.SphereGeometry(1, 20, 10);
  socket.scale(.058, .022, .155);
  const socketMesh = add(mouse, 'Recessed wheel socket', socket, footDark, 0, wheelY + .018, wheelZ);
  socketMesh.rotation.x = -Math.atan((crown(0, wheelZ + .04) - crown(0, wheelZ - .04)) / .08);
  const wheel = collection(), steps = 56;
  const tyre = [[-.036,.053],[-.029,.077],[-.02,.083],[.02,.083],[.029,.077],[.036,.053]];
  for (let i = 0; i <= steps; i++) {
    const a = 2 * PI * i / steps;
    tyre.forEach(([x, r], j) => {
      const radius = r - (i % 2 ? .004 : 0);
      wheel.vertex(x, radius * cos(a), radius * sin(a), 1);
      if (i < steps && j < tyre.length - 1) {
        const id = i * tyre.length + j;
        wheel.face(id, id + tyre.length, id + tyre.length + 1, id + 1);
      }
    });
  }
  add(mouse, 'Ribbed scroll wheel', wheel.build(), plastic(0x4c535c, .68), 0, wheelY, wheelZ);

  // Matching classic light-gray PS/2 / USB cables
  const cables = [
    tube([[.42,.13,.66],[.55,.10,.48],[.78,.03,.32],[1.22,.015,.26],
      [1.76,.015,.20],[2.06,.015,-.05],[2.14,.015,-.60],[2.16,.015,-1.50],[2.46,.055,-2.29]], .017, 36),
    tube([[2.71,.095,1.12],[2.69,.085,.98],[2.63,.05,.82],[2.52,.018,.68],
      [2.34,.015,.46],[2.22,.016,.04],[2.24,.016,-.70],[2.35,.03,-1.72],[2.68,.054,-2.25]], .015, 36)
  ];
  add(root, 'PS2 cables', kit.merge(cables), plastic(0xb6b7b2, .52));
  return root;
}
