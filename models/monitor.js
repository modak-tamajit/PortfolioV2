// Dimensions are expressed in decimetres. The glass apex is the origin of the camera crossing.
import * as T from 'three';
export const glass = {halfX:1.73,halfY:1.25,center:2.50};
const TAU=Math.PI*2;
function loop(w,h,r,cy,z,arch=0,bulge=0){
  const curve=new T.Path(), x=w/2, y=h/2;
  curve.moveTo(-x+r,-y);
  curve.lineTo(x-r,-y);
  curve.absarc(x-r,-y+r,r,-Math.PI/2,0,false);
  curve.lineTo(x,y-r);
  curve.absarc(x-r,y-r,r,0,Math.PI/2,false);
  curve.lineTo(-x+r,y);
  curve.absarc(-x+r,y-r,r,Math.PI/2,Math.PI,false);
  curve.lineTo(-x,-y+r);
  curve.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI,false);
  return curve.getSpacedPoints(112).slice(0,112).map(p=>new T.Vector3(
    p.x+bulge*(p.x/x)*(1-(p.y/y)**2),p.y+cy+arch*(p.y/y)*(1-(p.x/x)**2),z));
}
function bridge(loops){
  const pts=[],idx=[];
  loops.forEach((l,i)=>{
    const n=l.length;
    l.forEach((p,j)=>{
      pts.push(p.x,p.y,p.z);
      const a=i*n+j,b=i*n+(j+1)%n;
      if(i)idx.push(a-n,a,b,b,b-n,a-n);
    });
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

export function buildMonitor(parent,kit,screenMaterial){
  const shell=new T.Group();
  shell.name='LG 700E • display and tilt stand';
  parent.add(shell);
  const plastic=(color,roughness=.67,metalness=.025)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
  const ivory=plastic(0xdcd6c5), warm=plastic(0xb9af9b), deep=plastic(0x827763),
        recess=plastic(0x302e2b), dark=plastic(0x141617), button=plastic(0xe9ddc5,.46),
        satin=plastic(0xbeb6a0,.38,.18);
  // A subtly stippled casting, with no photographs or pre-rendered surfaces.
  let seed=914;
  const noise=new Uint8Array(128*128);
  for(let i=0;i<noise.length;i++){seed=(seed*16807)%2147483647;noise[i]=seed%256}
  const bump=new T.DataTexture(noise,128,128,T.RedFormat);
  bump.wrapS=bump.wrapT=T.RepeatWrapping;
  bump.repeat.set(3,3);bump.magFilter=T.LinearFilter;bump.minFilter=T.LinearMipmapLinearFilter;
  bump.generateMipmaps=true;bump.needsUpdate=true;
  function add(g,m,x=0,y=0,z=0){
    const mesh=new T.Mesh(g,m);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    shell.add(mesh);return mesh;
  }
  const strip=(rings,m)=>{
    const g=bridge(rings.map(a=>loop(...a)));
    if(m===ivory||m===warm){
      const pos=g.getAttribute('position'),uv=[];
      for(let i=0;i<pos.count;i++)uv.push((pos.getX(i)-pos.getZ(i)*.65)*.36,(pos.getY(i)+pos.getZ(i)*.46)*.36);
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      m.bumpMap=bump;m.bumpScale=.0028;
    }
    return add(g,m);
  };
  const box=(w,h,d,r,mat,x,y,z)=> add(kit.round(w,h,d,r),mat,x,y,z);
  const circle=(r,len,mat,x,y,z)=>{
    const mesh=add(new T.CylinderGeometry(r,r,len,40),mat,x,y,z);
    mesh.rotation.x=Math.PI/2;return mesh;
  };
  const rim=(r,b,mat,x,y,z)=>add(new T.TorusGeometry(r,b,6,40),mat,x,y,z);
  // Cross-sections start at the glass and wrap around to the rear housing.
  const inner=[3.43,2.46,.085,2.50,-.062,.027,.012];
  const reveal=[3.51,2.55,.062,2.50,-.025,.026,.015];
  const lip=[3.61,2.64,.051,2.50,.066,.028,.013];
  const shoulder=[4.13,3.36,.092,2.345,.062,.075,.023];
  const rear=[4.185,3.428,.12,2.345,-.47,.077,.025];
  strip([[3.40,2.44,.085,2.50,-.157,.025,.01],inner,reveal],recess);
  strip([reveal,lip],deep);
  strip([lip,[3.63,2.66,.055,2.50,.074,.028,.013],
        [3.655,2.683,.06,2.498,.075,.029,.014],
        [4.09,3.34,.09,2.345,.068,.075,.023],shoulder,
        [4.164,3.398,.105,2.345,.045,.077,.024],
        [4.185,3.428,.114,2.345,.006,.077,.025],
        [4.193,3.435,.117,2.345,-.062,.077,.025],rear],ivory);
  const joint=[4.16,3.4,.115,2.345,-.505,.076,.023];
  strip([rear,joint],recess);
  strip([joint,[4.17,3.41,.115,2.345,-.525,.068,.02],
         [4.165,3.40,.14,2.345,-.66,.072,.02],
         [4.05,3.33,.17,2.34,-1.36,.058,.021],
         [3.99,3.25,.19,2.32,-1.55,.045,.02],
         [3.83,3.11,.2,2.32,-1.70,.045,.02],
         [2.47,2.32,.235,2.24,-2.93,.03,.012],
         [2.24,2.19,.305,2.22,-3.15,.03,.007],
         [2.09,2.06,.3,2.22,-3.35,.03,.007],
         [1.95,1.93,.3,2.22,-3.54,.02,.004],
         [1.8,1.79,.29,2.22,-3.6,.02,.004]],warm);
  box(1.84,1.8,.4,.14,warm,0,2.22,-3.42);
  // Cooling slots along the tapered back and below its upper seam.
  const slots=[];
  for(let i=0;i<18;i++){
    const z=-.68-i*.036;
    for(const sign of [-1,1]){
      for(const y of [1.18,3.55]) {
        const g=new T.BoxGeometry(.022,.37,.017);
        g.translate(sign*(2.096-i*.0031),y,z);slots.push(g);
      }
    }
  }
  for(let i=0;i<58;i++){
    if(Math.abs(i-28.5)<3)continue;
    const x=(i-28.5)*.061;
    const g=new T.BoxGeometry(.031,.015,.52);g.rotateX(-.067);
    g.translate(x,4.091-.068*(x/2.08)**2,-1.05);slots.push(g);
  }
  add(kit.merge(slots),recess);
  // The screen is a bowed mesh. The transition begins at the tangent plane at its apex.
  const glassMesh=new T.PlaneGeometry(3.51,2.58,40,32);
  const pos=glassMesh.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,-.048*(pos.getX(i)/1.73)**2-.036*(pos.getY(i)/1.25)**2);
  glassMesh.computeVertexNormals();
  const face=add(glassMesh,screenMaterial,0,2.5,0);
  face.name='Curved phosphor glass';face.castShadow=face.receiveShadow=false;

  // The base swivels on two low, elliptical rings.
  function stand(profile,mat){
    const lathe=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),56);
    const m=add(lathe,mat,0,0,-1.28);m.scale.z=.82;return m;
  }
  stand([[.001,.015],[1.41,.015],[1.48,.045],[1.51,.086],[1.51,.12],[1.46,.16],[.001,.16]],deep);
  stand([[1.49,.122],[1.53,.142],[1.55,.19],[1.54,.226],[1.50,.25],[1.35,.29],[.87,.35],[.001,.35]],ivory);
  stand([[.915,.315],[.96,.36],[.96,.4],[.93,.44],[.72,.52],[.68,.6],[.63,.72],[.001,.72]],warm);
  stand([[.58,.426],[.74,.498],[.86,.56],[.90,.65],[.91,.74],[.001,.75]],recess);

  // Printed legends follow the front panel, allowing sharp macro shots.
  function badge(w,h,x,y,paint,z=.084){
    const c=document.createElement('canvas');
    c.width=Math.round(w*570);c.height=Math.round(h*570);
    const ctx=c.getContext('2d');
    ctx.scale(570,570);ctx.fillStyle=ctx.strokeStyle='#252422';ctx.textBaseline='middle';
    paint(ctx);
    const t=new T.CanvasTexture(c);
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    const mesh=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),x,y,z);
    mesh.castShadow=mesh.receiveShadow=false;
  }
  badge(.53,.155,-1.61,3.979,c=>{c.font='italic bold .096px Arial';c.fillText('700E',.012,.081)});
  badge(.64,.24,-1.47,.907,c=>{
    c.beginPath();c.arc(.115,.12,.095,0,TAU);c.fill();
    c.strokeStyle='#dcd1b8';c.lineWidth=.009;
    c.beginPath();c.arc(.115,.12,.071,0,TAU*.72);c.lineTo(.115,.05);c.stroke();
    c.beginPath();c.moveTo(.116,.076);c.lineTo(.116,.158);c.lineTo(.14,.158);c.stroke();
    c.beginPath();c.moveTo(.144,.119);c.lineTo(.186,.119);c.stroke();
    c.fillStyle='#dcd1b8';c.beginPath();c.arc(.084,.092,.011,0,TAU);c.fill();
    c.fillStyle='#242021';c.font='900 .18px Arial';c.fillText('LG',.235,.13);
  });
  const controlY=.835;
  circle(.062,.026,deep,-.407,controlY,.086);circle(.048,.032,button,-.407,controlY,.096);
  box(.13,.13,.026,.02,deep,.4,controlY,.086);box(.105,.105,.04,.018,button,.4,controlY,.097);
  for(let i=0;i<4;i++){
    const a=i*TAU/4, x=.157*Math.cos(a),y=controlY+.119*Math.sin(a);
    const g=new T.CylinderGeometry(.068,.071,.035,3);
    g.rotateX(Math.PI/2);g.rotateZ(a+Math.PI/2);
    add(g,recess,x,y,.076);
    const cap=g.clone();cap.scale(.81,.81,1);add(cap,button,x,y,.094);
  }
  badge(1.38,.09,0,controlY,c=>{
    c.font='bold .042px Arial';c.fillText('MENU',.064,.05);c.fillText('SELECT',1.192,.05);
  });
  const power=new T.Vector3(1.285,.872,.113);
  const {x,y}=power;
  circle(.153,.03,deep,x,y,.071);rim(.142,.011,button,x,y,.09);
  circle(.122,.05,satin,x,y,.091);rim(.113,.006,ivory,x,y,.115);
  badge(.13,.13,x,y,c=>{
    c.strokeStyle='#625f55';c.lineWidth=.011;c.lineCap='round';
    c.beginPath();c.arc(.064,.071,.036,-1,Math.PI+1);c.stroke();
    c.beginPath();c.moveTo(.064,.019);c.lineTo(.064,.06);c.stroke();
  },.121);
  circle(.026,.024,dark,1.03,.873,.075);
  const diode=new T.MeshBasicMaterial({color:0x9fffce});
  circle(.016,.015,diode,1.03,.873,.09);
  const osdMenu=new T.Vector3(-.407,controlY,.112);
  return {power,osdMenu,face,setPower(on){diode.color.set(on?0x99ffcb:0x303127)}};
}
