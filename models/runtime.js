import * as T from 'three';
import xpWallpaper from '../assets/windows-xp.jpg';

// Embed the supplied file once. A data URL also works as a file:// WebGL texture.
const wallpaper=document.querySelector('#wallpaper');
wallpaper.src=xpWallpaper;
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cameraPose,homography,step,focal} from './path.mjs';
import {makeGlass} from './glass.js';
import {buildRoom} from './room.js';
import {buildMonitor,glass} from './monitor.js';
import {buildPeripherals} from './peripherals.js';
import {buildTower} from './tower.js';
import {gallery} from './gallery.js';

const kit={
  round:(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,2,r),
  merge:shapes=>mergeGeometries(shapes,false)
};
function deskLights(room,shadows){
  room.add(new T.HemisphereLight(0xc4dbff,0x986657,1.14));
  const key=new T.DirectionalLight(0xffd3a4,1.83);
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
  room.add(key,fill,edge,blue);
}

// Each button is a real focusable control. Its bounds are derived from the
// current camera rather than fixed percentages of the hero.
function projections(camera,monitor,tower){
  const screen=document.querySelector('.crt');
  const buttons=[document.querySelector('.monitor'),document.querySelector('.tower')];
  const power=[monitor.power,tower.power];
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y])=>
    new T.Vector3(x*(glass.halfX-.02),glass.center+y*(glass.halfY-.02),-.042));
  const point=new T.Vector3();
  return function align(w,h){
    const project=v=>{
      point.copy(v).project(camera);
      return {x:(point.x+1)*.5*w,y:(1-point.y)*.5*h};
    };
    screen.style.transform='matrix3d('+homography(corners.map(project),460,330).join(',')+')';
    buttons.forEach((b,i)=>{
      const {x,y}=project(power[i]);
      b.style.left=x+'px';b.style.top=y+'px';
    });
  };
}

window.createDesk=function(canvas,onLoss,request){
  const lightMode=Boolean(navigator.deviceMemory<=2 || navigator.hardwareConcurrency<=2);
  const options={antialias:!lightMode,alpha:false,powerPreference:'default'};
  const context=canvas.getContext('webgl2',options);
  if(!context)return null;
  const renderer=new T.WebGLRenderer({canvas,context,...options});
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
  deskLights(room,shadows);
  buildRoom(T,room,kit);
  const monitor=buildMonitor(room,kit,crt);
  const tower=buildTower(T,room,kit);
  buildPeripherals(T,room,kit);
  const align=projections(camera,monitor,tower);
  interior.add(sky);
  const show=gallery(interior,kit);
  let width=0,height=0,last=-1,changeStart=0,lastPower=null;
  canvas.addEventListener('webglcontextlost',onLoss,{once:true});
  return function draw({p,w,h,small,x,y,orbit,inspect,chosen,time,still,on}){
    const aspect=w/h;
    if(width!==w || height!==h){
      width=w;height=h;
      const budget=lightMode?850000:2100000;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,lightMode?1:1.6,Math.sqrt(budget/w/h)));
      renderer.setSize(w,h,false);
      renderer.getDrawingBufferSize(u.resolution.value);
    }
    const pose=cameraPose(p,aspect,small,x,y,orbit,inspect);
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
      monitor.setPower(on);tower.setPower(on);lastPower=on;
    }
    u.pointer.value.set(x,y);
    u.blend.value=pose.blend;
    u.depthMix.value=step(.676,.89,p);
    u.compact.value=small?1:0;
    u.time.value=time;
    u.power.value=on?1:step(.24,.45,p);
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
  };
};
