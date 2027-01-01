import * as T from 'three';
import {step,mix,focal} from './path.mjs';
import {laptop,street,caseFile,assignment} from './objects.js';

// The viewing axis points at each object instead of using a centred turntable.
// This keeps type square to the eye on wide screens and on the compact stage.
export function gallery(parent,kit){
  const station=new T.Group();
  parent.add(station);
  const cases=[laptop,street,caseFile,assignment];
  const cache=[],accent=[0xffad62,0x88ddff,0xc2aeff,0x84ecce];
  const key=new T.DirectionalLight(0xfff2df,2.1);
  key.position.set(-3,5,5);
  const edge=new T.DirectionalLight(0xffffff,3.2);
  edge.position.set(4,3,-3);
  parent.add(key,edge,new T.HemisphereLight(0xf1f7ff,0xa5acc6,1.65));
  const color=new T.Color();

  // Only build the selected case. Its meshes, type and UI textures are reused
  // during subsequent selections. The hero never needs to upload these maps.
  let current=null;
  return function show({p,small,aspect,chosen,x,y,change}){
    color.setHex(accent[chosen]);
    station.visible=p>.73;
    if(!station.visible)return color;
    const model=cache[chosen]??=cases[chosen](kit);
    if(current!==model){
      if(current)station.remove(current.root);
      station.add(model.root);
      current=model;
      edge.color.copy(color);
    }
    const t=step(.73,.95,p),d=6.7,h=d/focal,w=h*aspect;
    const u=small?0:.204,v=small ? .225:.075;
    const fit=Math.min(w*(small ? .74:.387)/model.width,h*(small ? .27:.475)/model.height);
    station.position.set(w*u,2.5+h*(v-.028*(1-change)),-6.8-d);
    station.rotation.set(
      Math.atan(v/focal)+.07*y+.14*(1-t),
      -Math.atan(u*aspect/focal)+.105*x+.22*(1-t)+.13*(1-change),
      -.036*(1-change),'YXZ'
    );
    station.scale.setScalar(fit*mix(.65,1,t)*step(.73,.85,p)*mix(.94,1,change));
    return color;
  };
}
