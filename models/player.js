// Same physical assembly for the desk and the listening view. Units are dm.
import {step, mix} from './path.mjs';
const tau=2*Math.PI;
function artwork(T,dim,paint){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=dim;
  const c=sheet.getContext('2d');c.scale(dim/1000,dim/1000);
  paint(c);
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}
function gradient(c,x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function dial(c){
  c.fillStyle=gradient(c,0,150,970,860,['#93939b','#c2c1c6','#edece9','#c3c4ca','#a9a9b0','#d0d1d6','#eceae8','#b3b3b9']);
  c.fillRect(0,0,1000,1000);
  let seed=11;
  const random=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  for(let k=0;k<14500;k++){
    c.fillStyle=random()>.5?'#fff2':'#30303516';
    c.fillRect(random()*1000,random()*1000,random()*7,.9);
  }
  function oval(x,y,w,h,col){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill();
  }
  const rim=gradient(c,330,60,655,413,['#424054','#fff','#87868a','#fff']);
  // Recessed display pod with pad-printed frequency and model markings.
  oval(500,277,226,176,rim);oval(500,277,220,170,'#5b596a');
  oval(500,277,216,165,gradient(c,500,120,500,410,['#afafb5','#e0dfe0','#c2c4cb']));
  c.textAlign='center';
  function print(s,x,y,size,color='#272439',face='Arial'){
    c.font='bold '+size+'px '+face;c.fillStyle=color;c.fillText(s,x,y);
  }
  print('SONY',500,196,56,'#1e1f28','Georgia');
  c.fillStyle='#454449';c.fillRect(335,213,330,97);
  c.fillStyle=gradient(c,342,219,472,285,['#819180','#a8b29a','#b4bca8']);
  c.fillRect(342,220,316,83);
  print('01   0:00',500,281,51,'#303728','monospace');
  print('DIGITAL    MEGA    BASS',500,343,14);
  print('W.',500,400,61,'#363273','Arial Black');
  print('FM / AM',779,356,30,'#393574');
  print('DIGITAL TUNER',780,379,12,'#393574');
  print('G-PROTECTION',235,368,18,'#434352');
  print('CD   W A L K M A N',500,513,28,'#323343');
  print('D - F J  2 1 0',500,543,15,'#645f66');
  oval(500,702,281,100,rim);oval(500,703,275,94,'#39355a');
  oval(500,700,148,135,'#39355a');
  print('SOUND',147,592,16);print('MODE',854,592,16);
  print('VOL    −       +',692,847,19);print('■    STOP',323,847,17);
  print('O P E N    ▸',500,938,18);
  for(let r=486;r<498;r+=3){
    c.beginPath();c.arc(500,500,r,0,tau);c.lineWidth=2;c.strokeStyle=r%2?'#fff8':'#62606b55';c.stroke();
  }
}
function lacquer(c){
  const g=c.createConicGradient(.3,500,500);
  ['#bfbfc0','#e8e5e1','#9ea3a1','#95d8ff','#c2f0cf','#fff4c3','#f6b5bd','#c0bba7','#f0f2f2','#9d9caa','#a7b3b5','#e1ebf7','#e6c9df','#fbefec','#bbbcc0','#eae9e6','#bfbfc0'].forEach((s,i)=>g.addColorStop(i/16,s));
  c.fillStyle=g;c.fillRect(0,0,1000,1000);
  for(let r=147;r<498;r+=2.1){
    c.strokeStyle=r>486?'#fff8':'#282d3615';c.lineWidth=.7;c.beginPath();c.arc(500,500,r,0,tau);c.stroke();
  }
  c.fillStyle='#16355b';c.textAlign='center';c.font='italic 65px "Segoe Print",cursive';
  c.fillText('2008',500,281);c.font='bold 24px Arial';c.fillText('CD-R     /     80 MIN     /     700 MB',500,767);
}
export function addWalkman(T,room,kit,closeup=false){
  const body=new T.Group();room.add(body);
  body.name='Sony portable CD player';
  const mat=(color,metalness=.13,roughness=.48)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const silver=mat(0xcac9ce,.33,.32),gun=mat(0x726f78,.4,.39),black=mat(0x202026),rubber=mat(0x0f1014),blue=mat(0x2d2e49),chrome=mat(0xe2e3e4,.45,.22);
  function add(parent,geo,material,x,y,z){
    const item=new T.Mesh(geo,material);
    item.position.set(x,y,z);item.castShadow=item.receiveShadow=true;
    parent.add(item);return item;
  }
  const ring=(parent,r,y,h,m,x=0,z=0,t=r)=>add(parent,new T.CylinderGeometry(t,r,h,closeup?112:60),m,x,y,z);
  const bead=(parent,r,y,w,m,x=0,z=0)=>{
    const torus=add(parent,new T.TorusGeometry(r,w,8,closeup?108:48),m,x,y,z);
    torus.rotation.x=-Math.PI/2;
  };
  function print(parent,r,y,map,inner=0){
    const face=add(parent,new T.RingGeometry(inner,r,closeup?112:64),new T.MeshStandardMaterial({map,roughness:.43,metalness:.09}),0,y,0);
    face.rotation.x=-Math.PI/2;face.castShadow=false;
    return face;
  }
  ring(body,.665,.055,.105,rubber,0,0,.731);
  ring(body,.731,.121,.074,black);ring(body,.734,.164,.012,gun);
  ring(body,.691,.174,.013,rubber);
  add(body,kit.round(.53,.11,.09,.03),gun,0,.175,-.65);
  const pivot=new T.Group();body.add(pivot);pivot.position.set(0,.188,-.647);
  const lid=new T.Group();pivot.add(lid);lid.position.z=.647;
  ring(lid,.724,.038,.022,rubber);
  ring(lid,.731,.067,.047,gun);
  ring(lid,.731,.104,.035,silver,0,0,.703);
  bead(lid,.701,.119,.006,chrome);
  print(lid,.701,.122,artwork(T,closeup?1024:384,dial));
  const buttons=[];
  for(let i=-1;i<=1;i++){
    const z=.282,x=i*.273,r=i?.083:.151;
    ring(lid,r,.132,.018,gun,x,z);
    const key=ring(lid,r*.96,.154,.031,chrome,x,z,r*.88);
    key.userData.control=i;buttons.push(key);
    bead(lid,r*.77,.169,.004,silver,x,z);
    if(!i)bead(lid,r*.61,.169,.003,gun,x,z);
    for(const shift of i?[-.018,.018]:[.007]){
      const triangle=add(lid,new T.CircleGeometry(i?.029:.041,3),blue,x+shift,.171,z);
      triangle.rotation.x=-Math.PI/2;
      if(i<0)triangle.rotation.z=Math.PI;
    }
  }
  for(const x of [-.494,.494])ring(lid,.04,.135,.023,chrome,x,.231);
  const cd=new T.Group();body.add(cd);cd.position.y=.205;
  if(closeup){
    ring(body,.105,.216,.047,gun);ring(body,.074,.244,.019,black);
    bead(body,.112,.222,.008,chrome);bead(body,.67,.19,.012,black);
    add(body,kit.round(.40,.024,.125,.012),gun,.306,.189,0);
    ring(body,.044,.207,.013,blue,.356,0);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      ring(body,.013,.184,.008,silver,Math.cos(a)*.648,Math.sin(a)*.648);
    }
    const disc=print(cd,.606,0,artwork(T,768,lacquer),.078);
    disc.material.side=T.DoubleSide;
    bead(cd,.60,-.004,.006,silver);bead(cd,.097,.001,.014,gun);
    ring(lid,.625,.022,.012,black);bead(lid,.606,.012,.009,gun);
    ring(lid,.112,.005,.026,gun);
    for(let i=0;i<12;i++){
      const vent=add(body,kit.round(.032,.036,.012,.002),rubber,0,.105,0);
      const a=.6+i*.058;vent.rotation.y=a;vent.position.set(.73*Math.sin(a),.105,.73*Math.cos(a));
    }
    for(const x of [-.23,.23])add(body,kit.round(.134,.041,.023,.008),gun,x,.14,.687);
  }else{
    body.position.set(3.53,-.694,1.78);body.rotation.y=-.25;
    const path=[[.702,.107,.012],[.81,.105,.012],[.848,.025,.25],[.773,.019,.664],[.4,.019,.765],[-.31,.022,.74],[-.51,.025,.90],[-.63,-.162,1.065],[-.64,-.62,1.11]];
    add(body,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),42,.014,6),rubber,0,0,0);
    add(body,kit.round(.125,.055,.064,.023),black,.756,.106,.012);
  }
  body.updateMatrixWorld(true);
  return {body,cd,pivot,buttons,center:body.localToWorld(new T.Vector3(0,.213,0)),radius:.76};
}

// Draw only while loading a disc or interacting. The hinge axis stays on the
// back of the chassis, while the disc clears the rim and seats over the hub.
export function closeUp(T,kit,canvas,activate){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,20);
  const {body,cd,pivot,buttons}=addWalkman(T,scene,kit,true);
  const light=(color,value,x,y,z)=>{
    const l=new T.DirectionalLight(color,value);l.position.set(x,y,z);scene.add(l);
  };
  scene.add(new T.HemisphereLight(0xfffbef,0x898da3,1.65));
  light(0xfff3df,1.67,-3,5,3);light(0xaccbff,2.55,4,1,-3);
  light(0xfff2e8,1.15,-1,.3,-5);
  const ray=new T.Raycaster(),uv=new T.Vector2();
  let progress=1,handle=0;
  function draw(p=progress){
    progress=p;
    const lift=step(.01,.255,p)*(1-step(.71,.955,p)),enter=step(.22,.645,p);
    pivot.rotation.x=-lift*1.91;
    cd.visible=p>=.22;
    cd.position.set((1-enter)*1.87,.211+(1-step(.50,.712,p))*.57,(1-enter)*.52);
    cd.rotation.set(-.12*(1-enter),-.75*(1-enter),.26*(1-enter));
    const stretch=step(0,.28,p)*(1-step(.67,1,p));
    body.rotation.y=mix(-.16,-.47,stretch);
    const w=canvas.clientWidth||600,h=canvas.clientHeight||560;
    const d=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d))renderer.setSize(Math.floor(w*d),Math.floor(h*d),false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    camera.position.set(.15,2.9-.19*stretch,1.73+1.51*stretch);
    camera.lookAt(0,.13+stretch*.31,0);
    renderer.render(scene,camera);
  }
  function target(e){
    if(progress!==1)return;
    const r=canvas.getBoundingClientRect();
    uv.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    ray.setFromCamera(uv,camera);
    return ray.intersectObjects(buttons,false)[0]?.object;
  }
  canvas.onpointermove=e=>{canvas.style.cursor=target(e)?'pointer':''};
  canvas.onclick=e=>{const key=target(e);if(key)activate(key.userData.control)};
  return {
    load(ms){
      cancelAnimationFrame(handle);
      const start=performance.now();
      function frame(now){
        const p=Math.min(1,Math.max(0,(now-start)/ms));
        draw(p);if(p<1)handle=requestAnimationFrame(frame);
      }
      frame(start);
    },
    rest(open=false){cancelAnimationFrame(handle);draw(open?.215:1)},
    resize(){if(canvas.clientWidth)draw()},
    stop(){cancelAnimationFrame(handle)}
  };
}
