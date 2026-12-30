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
export function cameraPose(progress,aspect,small,x=0,y=0,orbit=0,inspect=0){
  const t=clamp(progress);
  const straighten=step(.25,.57,t);
  const arc=step(.015,.28,t);
  const focus=step(.30,.565,t);
  const start=small?Math.max(12.3,7.54/aspect):Math.max(7.04,11.85/aspect);
  const reveal=small?Math.max(8.65,5.85/aspect):Math.max(5.56,10.3/aspect);
  const fill=focal*Math.min(1.69,2.63/aspect);
  let d=distance(t,[[0,focal*start],[.29,focal*reveal],[.48,focal*Math.max(3.45,4.8/aspect)],[.605,fill],[.69,0],[.845,-4.73],[1,-6.8]]);
  let yaw=(-.346-.184*arc+x*.073)*(1-straighten);
  let pitch=(.255-.13*arc-y*.037)*(1-straighten);
  const centerX=small?mix(.395,.446,arc):mix(.612,.676,arc);
  const centerY=small?mix(.685,.595,arc):mix(.451,.485,arc);
  let u=mix(centerX,.5,focus), v=mix(centerY,.5,focus);
  if(inspect>0){
    yaw=mix(yaw,orbit,inspect);
    pitch=mix(pitch,.30,inspect);
    d=mix(d,focal*Math.max(8.9,8.66/aspect),inspect);
    u=mix(u,.5-Math.min(.127,1.17*1.49/d/aspect)*Math.cos(orbit),inspect);v=mix(v,small?.48:.42,inspect);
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
