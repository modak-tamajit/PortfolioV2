import * as T from 'three';

// Both surfaces sample the same live pixels. As the envelope of the glass
// leaves the frame, the wallpaper is reprojected into the viewport. The virtual
// world continues the exact same shader beyond the physical display.
export function makeGlass(lake,wallpaper){
  const photo=new T.Texture(wallpaper);
  if(wallpaper.naturalWidth)photo.needsUpdate=true;
  else wallpaper.addEventListener('load',()=>{photo.needsUpdate=true},{once:true});
  const map=new T.CanvasTexture(lake);
  map.generateMipmaps=false;
  map.magFilter=map.minFilter=T.NearestFilter;
  const uniforms={
    desktop:{value:map}, xp:{value:0}, resolution:{value:new T.Vector2(1,1)}, blend:{value:0},
    depthMix:{value:0},power:{value:1},tint:{value:new T.Color()},time:{value:0},
    pointer:{value:new T.Vector2()},compact:{value:0},bootBg:{value:new T.Color(0x000000)},bootMix:{value:0},
    degauss:{value:0},brightness:{value:1},contrast:{value:1},scanlines:{value:1}
  };
  const fragmentShader=`
    uniform sampler2D desktop;
    uniform vec2 resolution, pointer;
    uniform vec3 tint, bootBg;
    uniform float blend, depthMix, power, time, compact, xp, bootMix, degauss, brightness, contrast, scanlines;
    varying vec2 surface;
    void main(){
      vec2 coords=gl_FragCoord.xy/resolution;
      float aspect=resolution.x/resolution.y;
      // Fit the original 16:9 artwork to both the curved 4:3 area and the viewport.
      float imageAspect=mix(1.412,16./9.,xp);
      vec2 cover=vec2(min(1.,aspect/imageAspect),min(1.,imageAspect/aspect));
      vec2 world=(coords-.5)*cover+.5;
      world.x+=.119*(1.-cover.x)*(1.-xp);
      // Continue a gentle push toward the sun after crossing the bezel.
      vec2 anchor=mix(vec2(.63,.62),vec2(.5,.58),xp);
      world=mix(anchor,world,1.-.22*depthMix);
      vec2 glassUV=vec2((surface.x-.5)*min(1.,1.374/imageAspect)+.5,surface.y);
      vec2 src=mix(glassUV,world,blend);
      float wob=degauss*sin(surface.y*22.+time*42.)*.028*(1.-blend);
      float split=degauss*.014*(1.-blend);
      vec3 pixel=vec3(
        texture2D(desktop,src+vec2(wob+split,0.)).r,
        texture2D(desktop,src+vec2(wob,0.)).g,
        texture2D(desktop,src+vec2(wob-split,0.)).b
      );
      pixel=clamp(((pixel-.5)*contrast+.5)*brightness,0.,1.2);
      // Softly darken the phosphors close to the four rounded edges.
      vec2 xy=abs(surface-.5)*2.;
      float rim=pow(xy.x,9.)+pow(xy.y,9.);
      float stripe=mix(1.,.94+.055*cos(surface.y*1068.)*(1.-smoothstep(.003,.008,fwidth(surface.y))),scanlines);
      // A reflected window bends at the edges of the convex screen.
      vec2 r=surface+vec2(.09*(surface.y-.5)*(.5-surface.y),.12*(surface.x-.5)*(.5-surface.x));
      r.x+=.1*r.y-.03*pointer.x;
      float pane=(smoothstep(.015,.05,r.x)-smoothstep(.27,.32,r.x))*smoothstep(.32,.72,r.y);
      float bars=.8-.45*smoothstep(.41,.48,abs(fract(r.x*13.)-.5));
      float reflection=.11*pane*bars+.04*exp(-pow(abs(r.x-.41)*5.,2.))*surface.y;
      vec3 glass=mix(vec3(.013,.027,.05),pixel*stripe,power)*max(.39,1.-.42*rim);
      glass=mix(glass,bootBg*max(.55,1.-.35*rim),bootMix);
      glass+=reflection*vec3(.72,.84,1.)+vec3(.027,.031,.034)*pow(surface.y,4.);
      vec3 col=mix(glass,pixel,blend);
      vec2 q=coords-vec2(mix(.715,.5,compact),mix(.575,.775,compact));
      q.x*=aspect;
      float halo=exp(-9.5*dot(q,q));
      vec3 deep=vec3(.016,.025,.048)+vec3(.023,.03,.061)*(1.-coords.y);
      deep+=halo*(.041+.15*tint);
      col=mix(col,deep,depthMix);
      gl_FragColor=vec4(col,1.);
    }`;
  const vertexHeader='varying vec2 surface;void main(){surface=uv;';
  const crt=new T.ShaderMaterial({uniforms,vertexShader:vertexHeader+'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader});
  const outside=new T.ShaderMaterial({uniforms,vertexShader:vertexHeader+'gl_Position=vec4(position.xy,1.,1.);}',fragmentShader,depthWrite:false,depthTest:false});
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),outside);
  sky.renderOrder=-100;sky.frustumCulled=false;
  return {crt,sky,lakeMap:map,photo,uniforms};
}
