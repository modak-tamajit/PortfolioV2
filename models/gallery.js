import * as T from 'three';
import {step,mix,focal} from './path.mjs';

// The cases are represented by spatial diagrams, arranged behind the tube.
// No screens or game material from the projects are used as textures.
export function gallery(parent,kit){
  const station=new T.Group();
  parent.add(station);
  const models=[], accents=[0xffa668,0x8adfff,0xb59aff,0x7fefcd];
  const materials=accents.map(color=>{
    return {
      glow:new T.MeshBasicMaterial({color}),
      coat:new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.24,metalness:.6,roughness:.23}),
      metal:new T.MeshStandardMaterial({color:0x202937,roughness:.29,metalness:.64}),
      edge:new T.LineBasicMaterial({color,transparent:true,opacity:.73}),
      ghost:new T.MeshPhysicalMaterial({color,roughness:.45,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide}),
    };
  });
  function part(group,geometry,mat,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);group.add(m);return m;
  }
  function outline(mesh,mat){
    mesh.add(new T.LineSegments(new T.EdgesGeometry(mesh.geometry,16),mat));
  }
  for(let i=0;i<4;i++){
    const group=new T.Group();
    const {glow,coat,metal,edge,ghost}=materials[i];
    station.add(group);models.push(group);
    if(i===0){
      // ForgeOS. A cluster of addressable memory blocks, separated by gaps.
      const cube=kit.round(.48,.48,.48,.027);
      const seam=new T.EdgesGeometry(new T.BoxGeometry(.484,.484,.484));
      const inactive=[],vacant=[],live=[],wires=[];
      for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
        const used=(x===1&&y===1&&z===0)||(x===-1&&y===0&&z===1)||(x===1&&y===-1&&z===1)||(x===0&&y===0&&z===0);
        const free=(x===0&&y===1&&z===1)||(x===1&&y===0&&z===1)||(x===-1&&z===0&&y===-1);
        const a=x*.576,b=y*.59+(used?.11:0),c=z*.576;
        (used?live:free?vacant:inactive).push(cube.clone().translate(a,b,c));
        wires.push(seam.clone().translate(a,b,c));
      }
      part(group,kit.merge(inactive),metal);part(group,kit.merge(live),coat);
      part(group,kit.merge(vacant),ghost);group.add(new T.LineSegments(kit.merge(wires),edge));
    }else if(i===1){
      // EchoNav. The changing area of a sound wave.
      const segments=[];
      for(let j=0;j<68;j++){
        const a=j*Math.PI/34,r=.98,len=.11+Math.abs(Math.cos(3*a+.2)*Math.sin(5*a-.6))*.93;
        const seg=new T.CylinderGeometry(.021,.021,len,8);
        segments.push(seg.translate(Math.cos(a)*r,0,Math.sin(a)*r));
      }
      part(group,kit.merge(segments),coat);
      part(group,new T.TorusGeometry(.75,.008,6,96),glow).rotation.x=Math.PI/2;
      part(group,new T.IcosahedronGeometry(.31,1),metal);
      part(group,new T.TorusKnotGeometry(.29,.037,112,8,2,3),glow);
    }else if(i===2){
      // N.E.X.U.X. Several timelines, one central clock.
      for(let k=0;k<6;k++){
        const rail=part(group,new T.TorusGeometry(1.01-k*.04,.014,7,100),k%2?glow:coat);
        rail.rotation.set(.28,k*.51,k*.51);
        part(rail,new T.SphereGeometry(.058,16,10),glow,1.01-k*.04,0,0);
      }
      const core=part(group,new T.IcosahedronGeometry(.456,0),metal);
      outline(core,edge);
    }else{
      // Extracta. Layers of recognised text become an actionable item.
      for(let n=0;n<4;n++){
        const layer=part(group,kit.round(1.03,1.45,.055,.026),n===3?metal:ghost,(n-1.5)*.29,(n-1.5)*.14,(n-1.5)*.38);
        outline(layer,edge);
        for(let k=0;k<4;k++){
          const length=[.68,.59,.71,.42][k];
          part(layer,new T.BoxGeometry(length,.032,.015),glow,-.35+length/2,-k*.13+.17,.036);
        }
        part(layer,new T.BoxGeometry(.27,.17,.014),coat,-.212,.455,.036);
      }
    }
  }
  // Place real depth cues between the screen and the diagrams.
  let seed=6186;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const points=new T.BufferGeometry(),positions=[],colors=[];
  for(let i=0;i<3200;i++){
    const z=-.7-rand()*31,r=Math.pow(rand(),.6)*15;
    const a=rand()*Math.PI*2,lum=.23+rand()*.65;
    positions.push(Math.cos(a)*r,2.5+Math.sin(a)*r*.75,z);
    colors.push(lum*.77,lum*.85,lum);
  }
  points.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  points.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const dust=new T.Points(points,new T.PointsMaterial({size:.018,vertexColors:true,transparent:true,opacity:0,depthWrite:false}));
  parent.add(dust);
  const key=new T.DirectionalLight(0xfff4dd,2.2);
  key.position.set(-3,7,4);parent.add(key);
  const rim=new T.PointLight(0xffad62,14,10);
  parent.add(rim,new T.HemisphereLight(0xb0d9ff,0x9a83f2,1.34));
  const color=new T.Color();
  return function render({p,small,aspect,chosen,time,x,y,change}){
    const t=step(.65,.99,p);
    dust.material.opacity=step(.615,.75,p)*mix(.92,.37,t);
    dust.rotation.z=.085*(1-t);
    station.visible=p>.665;
    models.forEach((g,i)=>g.visible=i===chosen);
    const d=6.7,h=d/focal,w=h*aspect;
    station.position.set(small?0:w*.204,2.5+h*(small?.205:.044),-6.8-d);
    station.scale.setScalar(Math.min(h*(small?.125:.224),w*(small?.245:.136))*mix(.54,1,t)*step(.665,.77,p)*(.72+.28*change));
    station.rotation.set(.44+(chosen===1?.22:0)-y*.13,-.57+x*.32+Math.sin(time*.46)*.31+(1-t)*2.5+(1-change)*.53,.04*Math.cos(time*.55)+(1-t)*.73);
    station.position.y+=Math.sin(time*.9)*.044;
    rim.color.setHex(accents[chosen]);
    rim.position.copy(station.position);rim.position.x+=1.2;rim.position.z-=1.7;rim.position.y+=1.35;
    return color.setHex(accents[chosen]);
  };
}
