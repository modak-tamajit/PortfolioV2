import * as T from 'three';
// Share the same loaded image with the illustrated desk and enlarged desktop.
const wallpaper=document.querySelector('#wallpaper');
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cameraPose,homography,step,focal} from './path.mjs';
import {makeGlass} from './glass.js';
import {buildRoom} from './room.js';
import {buildMonitor,glass} from './monitor.js';
import {buildPeripherals} from './peripherals.js';
import {addWalkman,closeUp} from './player.js';
import {buildTower} from './tower.js';
import {gallery} from './gallery.js';

const kit={
  round:(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,2,r),
  merge:shapes=>mergeGeometries(shapes,false)
};
window.createWalkman=(canvas,activate)=>closeUp(T,kit,canvas,activate);
function deskLights(room,shadows){
  room.add(new T.HemisphereLight(0xd7deee,0x9b6040,.88));
  const key=new T.DirectionalLight(0xffdfb6,2.05);
  key.position.set(-5,6,4);
  if(shadows){
    key.castShadow=true;
    key.shadow.mapSize.set(1536,1536);
    Object.assign(key.shadow.camera,{left:-6,right:6,bottom:-5,top:6,near:.1,far:19});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias=.013;
    key.shadow.bias=-.00016;
  }
  const fill=new T.PointLight(0xff8036,10,8);
  fill.position.set(-3.9,2.5,.4);
  const edge=new T.DirectionalLight(0x82bbff,1.35);
  edge.position.set(4,2,-6);
  const blue=new T.PointLight(0x87caff,4.4,6);
  blue.position.set(4.9,3.7,1.6);
  // The screen casts a cool pool across the frame and keys.
  const phosphor=new T.PointLight(0xa8cbff,3.2,3.6);
  phosphor.position.set(-.23,1.85,1.42);
  room.add(key,fill,edge,blue,phosphor);
  return phosphor;
}

// Each button is a real focusable control. Its bounds are derived from the
// current camera rather than fixed percentages of the hero.
function projections(camera,monitor,tower,walkman){
  const button=document.querySelector('.walkman-hit');
  const screen=document.querySelector('.crt');
  const dots=[
    [document.querySelector('.monitor'),monitor.power],
    [document.querySelector('.tower'),tower.power],
    [document.querySelector('.osd-hit'),monitor.osdMenu],
    [document.querySelector('.eject-hit'),tower.eject],
    [document.querySelector('.jack-hit'),tower.jack]
  ].filter(([el])=>el);
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y])=>
    new T.Vector3(x*(glass.halfX-.02),glass.center+y*(glass.halfY-.02),-.042));
  const point=new T.Vector3();
  return function align(w,h){
    const project=v=>{
      point.copy(v).project(camera);
      return {x:(point.x+1)*.5*w,y:(1-point.y)*.5*h};
    };
    {
      const center=project(walkman.center);
      const depth=-point.copy(walkman.center).applyMatrix4(camera.matrixWorldInverse).z;
      button.style.left=center.x+'px';
      button.style.top=center.y+'px';
      button.style.width=(2*walkman.radius*focal*h/Math.max(.1,depth))+'px';
    }
    screen.style.transform='matrix3d('+homography(corners.map(project),460,330).join(',')+')';
    dots.forEach(([b,vec])=>{
      const {x,y}=project(vec);
      b.style.left=x+'px';b.style.top=y+'px';
    });
  };
}

// Let the browser process input between the CPU-heavy model and texture
// builders. The illustrated desk remains fully usable during the handoff.
const yieldForInput=()=>globalThis.scheduler?.yield?.() ?? new Promise(done=>setTimeout(done,0));
window.createDesk=async function(canvas,onLoss,request){
  const lightMode=Boolean(navigator.deviceMemory<=2 || navigator.hardwareConcurrency<=2);
  const options={antialias:!lightMode,alpha:false,powerPreference:'default'};
  const context=canvas.getContext('webgl2',options);
  if(!context)return null;
  const renderer=new T.WebGLRenderer({canvas,context,...options});
  canvas.addEventListener('webglcontextlost',onLoss,{once:true});
  await yieldForInput();
  const camera=new T.PerspectiveCamera(2*Math.atan(.5/focal)*180/Math.PI,1,.10,80);
  const room=new T.Scene(), interior=new T.Scene();
  room.background=new T.Color(0x05080d);
  const {lakeMap,photo,crt,sky,uniforms:u}=makeGlass(document.querySelector('#lake'),wallpaper);
  wallpaper.addEventListener('load',request,{once:true});
  const shadows=!lightMode;
  renderer.shadowMap.enabled=shadows;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=shadows;
  const phosphor=deskLights(room,shadows);
  await buildRoom(T,room,kit,yieldForInput);
  await yieldForInput();
  const monitor=buildMonitor(room,kit,crt);
  await yieldForInput();
  const tower=buildTower(T,room,kit);
  await yieldForInput();
  buildPeripherals(T,room,kit);
  await yieldForInput();
  const align=projections(camera,monitor,tower,addWalkman(T,room,kit));
  interior.add(sky);
  const show=gallery(interior,kit);
  await yieldForInput();
  if(context.isContextLost())return null;
  // Prewarm the visible room during idle time, while the HTML desk still works.
  if(context.getExtension('KHR_parallel_shader_compile')){
    await renderer.compileAsync(room,camera);
    if(context.isContextLost())return null;
  }
  let width=0,height=0,last=-1,changeStart=0,lastPower=null,trayMix=0;
  return function draw({p,w,h,small,x,y,orbit,inspect,chosen,time,still,on,pitch=0,focus=null,degauss=0,brightness=1,contrast=1,scanlines=1,tray=false}){
    const aspect=w/h;
    if(width!==w || height!==h){
      width=w;height=h;
      const budget=lightMode?850000:2100000;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,lightMode?1:1.6,Math.sqrt(budget/w/h)));
      renderer.setSize(w,h,false);
      renderer.getDrawingBufferSize(u.resolution.value);
    }
    const pose=cameraPose(p,aspect,small,x,y,orbit,inspect,pitch,focus);
    camera.position.set(pose.x,pose.y,pose.z);
    camera.rotation.set(-pose.pitch,pose.yaw,0,'YXZ');
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    // Off-axis framing lets the typography occupy its own side of the desk.
    camera.projectionMatrix.elements[8]=1-2*pose.u;
    camera.projectionMatrix.elements[9]=2*pose.v-1;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld(true);
    if(lastPower!==on){
      monitor.setPower(on);tower.setPower(on);phosphor.visible=on;lastPower=on;
    }
    const trayGoal=tray?1:0;
    trayMix+=Math.max(-.08,Math.min(.08,trayGoal-trayMix));
    tower.setTray(trayMix);
    u.pointer.value.set(x,y);
    u.blend.value=pose.blend;
    u.depthMix.value=step(.62,.77,p);
    u.compact.value=small?1:0;
    u.time.value=time;
    u.power.value=on?1:step(.24,.45,p);
    u.degauss.value=degauss;
    u.brightness.value=brightness;
    u.contrast.value=contrast;
    u.scanlines.value=scanlines;
    const boot=document.documentElement.dataset.boot;
    u.bootMix.value=on&&boot?1-step(.34,.47,p):0;
    if(boot==='login'||boot==='welcome')u.bootBg.value.setHex(0x00309c);
    else u.bootBg.value.setHex(0x000000);
    const xp=document.documentElement.dataset.wallpaper==='xp' && wallpaper.naturalWidth>0;
    u.desktop.value=xp?photo:lakeMap;
    u.xp.value=Number(xp);
    if(!xp && p<.64)lakeMap.needsUpdate=true;
    if(!pose.inside){
      if(p<.44)align(w,h);
    }else{
      if(last!==chosen){last=chosen;changeStart=time}
      u.tint.value.copy(show({p,small,aspect,chosen,time,x,y,change:still?1:step(0,.39,time-changeStart)}));
    }
    renderer.render(pose.inside?interior:room,camera);
    return (pose.inside && !still && time-changeStart<.39) || degauss>.005 || Math.abs(trayGoal-trayMix)>.01;
  };
};
