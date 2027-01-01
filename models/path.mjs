export const clamp=x=>Math.max(0,Math.min(1,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export const step=(lo,hi,x)=>{const t=clamp((x-lo)/(hi-lo));return t*t*(3-2*t)};

// World units are decimetres. z=0 is the tangent plane of the CRT.
// Each point gives scroll position and distance along the optical axis.
// Hermite tangents keep forward velocity continuous through the glass.
function distance(t,keys) {
  const i=Math.max(1,keys.findIndex(k=>k[0]>=t));
  const [a,p]=keys[i-1], [b,q]=keys[i], delta=b-a;
  const tangent=j=>{
    if(j===0||j===keys.length-1)return 0;
    const [x0,y0]=keys[j-1],[x1,y1]=keys[j],[x2,y2]=keys[j+1];
    return 2/((x1-x0)/(y1-y0)+(x2-x1)/(y2-y1));
  };
  const f=(t-a)/delta;
  return mix(p,q,f*f*(3-2*f))+delta*f*(1-f)*((1-f)*tangent(i-1)-f*tangent(i));
}
export const focal=1.49;
export function cameraPose(progress,aspect,small,x=0,y=0,orbit=0,inspect=0,pitchBias=0,focus=null){
  const t=clamp(progress);
  const straighten=step(.25,.57,t);
  const arc=step(.015,.28,t);
  const focusStep=step(.30,.565,t);
  const start=small?Math.max(13.7,9.54/aspect):Math.max(8.92,14.44/aspect);
  const reveal=small?Math.max(8.65,5.85/aspect):Math.max(5.56,10.3/aspect);
  const fill=focal*Math.min(1.69,2.63/aspect);
  let d=distance(t,[[0,focal*start],[.29,focal*reveal],[.48,focal*Math.max(3.45,4.8/aspect)],[.605,fill],[.69,0],[.845,-4.73],[1,-6.8]]);
  let yaw=(-.346-.184*arc+x*.073)*(1-straighten);
  let pitch=(.255-.13*arc-y*.037)*(1-straighten);
  const centerX=small?mix(.459,.446,arc):mix(.642,.676,arc);
  const centerY=small?mix(.649,.595,arc):mix(.407,.485,arc);
  let u=mix(centerX,.5,focusStep), v=mix(centerY,.5,focusStep);
  if(inspect>0){
    const targets={
      monitor:{yaw:-.12,pitch:.16,d:focal*4.8,u:.5,v:.45},
      tower:{yaw:.24,pitch:.10,d:focal*5.2,u:.33,v:.46},
      tray:{yaw:-.08,pitch:.58,d:focal*4.4,u:.48,v:.32}
    };
    const p=focus && targets[focus];
    const tYaw=p?p.yaw:orbit, tPitch=Math.max(.02,Math.min(.72,(p?p.pitch:.30)+pitchBias));
    const tD=p?p.d:focal*Math.max(8.9,8.66/aspect);
    const tU=p?p.u:.5-Math.min(.127,1.17*1.49/tD/aspect)*Math.cos(orbit);
    const tV=p?p.v:(small?.48:.42);
    yaw=mix(yaw,tYaw,inspect);
    pitch=mix(pitch,tPitch,inspect);
    d=mix(d,tD,inspect);
    u=mix(u,tU,inspect);v=mix(v,tV,inspect);
  }
  return {x:d*Math.sin(yaw)*Math.cos(pitch),y:2.5+d*Math.sin(pitch),z:d*Math.cos(yaw)*Math.cos(pitch),
    yaw,pitch,u,v,d,blend:step(.495,.609,t),inside:t>=.613};
}

// A plane-to-viewport homography keeps semantic DOM icons over the glass.
export function homography([a,b,c,d],width,height){
  const x1=b.x-c.x,x2=d.x-c.x,x3=a.x-b.x+c.x-d.x;
  const y1=b.y-c.y,y2=d.y-c.y,y3=a.y-b.y+c.y-d.y;
  const det=x1*y2-x2*y1;
  const g=(x3*y2-x2*y3)/det,h=(x1*y3-x3*y1)/det;
  return [(b.x-a.x+g*b.x)/width,(b.y-a.y+g*b.y)/width,0,g/width,
    (d.x-a.x+h*d.x)/height,(d.y-a.y+h*d.y)/height,0,h/height,
    0,0,1,0,a.x,a.y,0,1];
}
