// Full-size ANSI desktop keyboard, wired optical mouse and leads.
// Local units are decimetres. +Z is the front edge of the desk.
export function buildPeripherals(THREE, parent, kit) {
  const {sin, cos, PI, pow} = Math;
  const root = new THREE.Group();
  root.name = 'Wired desktop set';
  parent.add(root);
  const plastic = (color, roughness = .52, extra = {}) =>
    new THREE.MeshStandardMaterial({color, roughness, metalness: .075, ...extra});

  function add(node, name, geometry, material, x=0, y=0, z=0) {
    const obj = new THREE.Mesh(geometry, material);
    obj.name = name;
    obj.position.set(x,y,z);
    obj.castShadow = true;
    obj.receiveShadow = true;
    node.add(obj);
    return obj;
  }

  // One atlas for all the legends, with planar XZ coordinates on the caps.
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
      uv.push(.5+x/4.5,.5-z/1.6875);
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

  // Each contour is [elevation, width, depth, fillet, ambient shade].
  // Shared rings soften the normals at moulded edges. One indexed mesh
  // contains every key, including the two double-height keypad keys.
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

  const board = new THREE.Group();
  board.name='104-key keyboard';
  board.position.set(-.32,.134,1.60);
  board.rotation.x=.052;
  root.add(board);
  const graphite=plastic(0x282a30,.44,{vertexColors:true});
  const rubber=plastic(0x101216,.76);
  const casing=collection();
  mould(casing,0,0,[
    [-.087,4.29,1.43,.08,.3],[-.065,4.38,1.53,.085,.58],
    [-.048,4.408,1.566,.08,.7],[-.043,4.406,1.568,.08,.8],
    [-.040,4.392,1.555,.08,.3],[-.036,4.408,1.574,.08,.62],
    [-.025,4.42,1.583,.08,.78],[.005,4.42,1.59,.08,.9],
    [.023,4.411,1.581,.08,.98],[.042,4.374,1.55,.069,1],
    [.048,4.332,1.503,.058,1]
  ],5);
  add(board,'Bevelled enclosure',casing.build(),graphite);

  const keys=[];
  const pitch=.18, gap=.19;
  const rows=[-.548,-.288,-.098,.092,.282,.472];
  function key(col,row,label,w=1,h=1) {
    keys.push({
      x:(col+w/2-11.5)*pitch, z:rows[row]+(h-1)*gap/2,
      width:w*pitch-.009,depth:h*gap-.013,label,row
    });
  }
  function run(row,start,list) {
    let col=start;
    for(const item of list){
      const [label,w=1,h=1]=Array.isArray(item)?item:[item];
      key(col,row,label,w,h);
      col+=w;
    }
  }
  key(0,0,'Esc');
  for(let i=0;i<12;i++)key(2+i+(i/4|0)*.5,0,'F'+(i+1));
  run(0,15.5,['Print\nScreen','Scroll\nLock','Pause']);
  run(1,0,['~\n\x60','!\n1','@\n2','#\n3','$\n4','%\n5','^\n6','&\n7','*\n8','(\n9',')\n0','_\n-','+\n=',['Backspace',2]]);
  run(2,0,[['Tab',1.5],...'QWERTYUIOP','{\n[','}\n]',['|\n\\',1.5]]);
  run(3,0,[['Caps Lock',1.75],...'ASDFGHJKL',':\n;','"\n\x27',['Enter',2.25]]);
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

  const frame=collection(), caps=collection();
  for (const {x,z,width:w,depth:d,row,label} of keys) {
    // Unlit wells keep the inter-key shadow visible even in a bright HDRI.
    mould(frame,x,z,[[.047,w+.009,d+.013,.012,1],[.05,w+.009,d+.013,.012,1]],1);
    const top=.139+[.006,.002,-.002,0,.004,.007][row];
    mould(caps,x,z,[
      [.048,w,d,.015,.20],
      [.067,w-.003,d-.004,.015,.49],
      [top-.014,w-.022,d-.019,.019,.83],
      [top-.004,w-.03,d-.026,.017,1],
      [top,w-.042,d-.039,.012,1]
    ],2,label===''?-.005:.003);
  }
  add(board,'Switch plate',frame.build(),rubber);
  const legends=paint(2048,768,(ctx,w,h)=>{
    const scale=w/4.5;
    ctx.fillStyle='#34363b';
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#f8f6e9';
    ctx.textBaseline='middle';
    for(const {x,z,label,width} of keys) {
      if(!label)continue;
      const cx=w/2+x*scale, cy=h/2+z*scale;
      if(label==='Win') {
        ctx.save();
        ctx.translate(cx,cy);
        ctx.transform(1,0,-.16,1,0,0);
        for(const a of [-1,0]) for(const b of [-1,0])
          ctx.fillRect(a*12+1,b*12+1,10,10);
        ctx.restore();
        continue;
      }
      const lines=label.split('\n');
      const size=lines.length>1?18:label.length>2?16:label.length===2?19:25;
      ctx.font='bold '+size+'px Arial, sans-serif';
      ctx.textAlign=width>.2?'left':'center';
      const dx=width>.2?-(width-.083)*scale/2:0;
      lines.forEach((txt,i)=>ctx.fillText(txt,cx+dx,cy+(i-(lines.length-1)/2)*20,(width-.058)*scale));
    }
  });
  const keyMaterial=plastic(legends?0xffffff:0x34363b,.50,{map:legends,vertexColors:true});
  add(board,'Sculpted keycaps',caps.build(),keyMaterial);
  const inset=plastic(0x15171c,.38);
  add(board,'Lock indicator strip',kit.round(.68,.012,.122,.005),inset,1.71,.051,-.541);
  const active=plastic(0xb2cc71,.32,{emissive:0xa2ef66,emissiveIntensity:.8});
  const led=kit.round(.052,.011,.019,.004);
  const muted=plastic(0x475141,.34);
  for(let i=0;i<3;i++)
    add(board,'Lock indicator',led,i?muted:active,1.51+.199*i,.058,-.54);
  const feet=kit.round(.29,.082,.13,.022);
  for(const x of [-1.85,1.85])
    add(board,'Fold-out foot',feet,rubber,x,-.122,-.616);

  // The upper and lower shells share a curving belt line. Samples follow
  // the crown surface so the button cuts and wheel socket stay flush.
  const mouse = new THREE.Group();
  mouse.name='Optical mouse';
  mouse.position.set(2.67,0,1.64);
  mouse.rotation.y=.045;
  root.add(mouse);
  function curve(z) {
    const t=z/.505;
    const edge=.105+.037*(1-t*t)-.023*t-.029*Math.cos((t+.1)*PI);
    const half=.302*pow(Math.max(.0001,1-t*t),.40)*(1-.065*cos(PI*t)+.07*t);
    const height=(.23+.095*t)*pow(Math.max(.0001,1-t*t),.7);
    return {half,edge,height};
  }
  function crown(x,z) {
    const {half,edge,height}=curve(z);
    return edge+height*pow(Math.max(0,1-(x/half)**2),.43);
  }
  const shell=collection(),skirt=collection();
  const n=42, m=28;
  for(let j=0;j<=n;j++) {
    const z=.505*sin(PI*(j/n-.5));
    const {half,edge,height}=curve(z);
    for(let i=0;i<=m;i++) {
      const theta=PI*(i/m-.5);
      const x=half*sin(theta);
      const y=edge+height*pow(cos(theta),.86);
      shell.vertex(x,y,z,.82+.18*cos(theta));
      // A shallow curved base rolls under the rim and sits flat on the desk.
      const p=pow(cos(theta),.49);
      skirt.vertex(x*(1-.064*p),.013+(edge-.013)*(1-p),z*(1-.044*p),.76);
      if(i<m && j<n) {
        const a=j*(m+1)+i,b=a+m+1;
        shell.face(a,b,b+1,a+1);
        skirt.face(a,a+1,b+1,b);
      }
    }
  }
  add(mouse,'Graphite mouse shell',shell.build(),plastic(0x343942,.32,{vertexColors:true,metalness:.18}));
  add(mouse,'Soft-touch mouse grip',skirt.build(),plastic(0x19191c,.58));

  function tube(points,radius,segments) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(path,segments,radius,7,false);
  }
  const seams=[];
  for(const side of [-1,1]) {
    const profile=[];
    for(let i=0;i<=n;i++) {
      const z=.505*sin(PI*(i/n-.5)), {half,edge}=curve(z);
      profile.push([side*half,edge,z]);
    }
    seams.push(tube(profile,.0055,n));
  }
  const split=[], rim=[];
  for(let i=0;i<=36;i++){
    const z=-.505*cos(PI*.5*i/36);
    split.push([0,crown(0,z),z]);
    const x=curve(0).half*sin(PI*(i/36-.5));
    rim.push([x,crown(x,0),0]);
  }
  seams.push(tube(split,.0055,36),tube(rim,.0042,36));
  add(mouse,'Button seams',kit.merge(seams),rubber);

  const wheelZ=-.24;
  const wheelY=crown(0,wheelZ)-.039;
  const socket=new THREE.SphereGeometry(1,20,10);
  socket.scale(.057,.022,.151);
  const socketMesh=add(mouse,'Recessed wheel socket',socket,rubber,0,wheelY+.018,wheelZ);
  socketMesh.rotation.x=-Math.atan((crown(0,wheelZ+.04)-crown(0,wheelZ-.04))/.08);
  const wheel=collection(), steps=56;
  const tyre=[[-.036,.053],[-.029,.077],[-.02,.083],[.02,.083],[.029,.077],[.036,.053]];
  for(let i=0;i<=steps;i++) {
    const a=2*PI*i/steps;
    tyre.forEach(([x,r],j)=>{
      const radius=r-(i%2?.004:0);
      wheel.vertex(x,radius*cos(a),radius*sin(a),1);
      if(i<steps && j<tyre.length-1){
        const id=i*tyre.length+j;
        wheel.face(id,id+tyre.length,id+tyre.length+1,id+1);
      }
    });
  }
  add(mouse,'Ribbed scroll wheel',wheel.build(),plastic(0x43464a,.69),0,wheelY,wheelZ);

  const cables=[
    tube([[1.19,.127,.84],[1.23,.105,.70],[1.31,.036,.53],[1.51,.016,.43],
      [1.88,.016,.37],[2.08,.016,.23],[2.16,.016,-.28],[2.15,.016,-1.45],[2.46,.055,-2.29]],.016,36),
    tube([[2.647,.094,1.16],[2.636,.086,1.04],[2.595,.052,.87],[2.511,.018,.71],
      [2.331,.015,.49],[2.222,.016,.043],[2.24,.016,-.70],[2.35,.03,-1.72],[2.68,.054,-2.25]],.014,36)
  ];
  add(root,'USB cables',kit.merge(cables),plastic(0x17181d,.44));
  return root;
}

