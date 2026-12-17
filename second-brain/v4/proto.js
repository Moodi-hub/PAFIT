/* Moodi's Second Brain — v4 "Mégapole" prototype: the MOODI district.
   Real CC0 models (Kenney city kits), repainted to the DIRECTION.md palette:
   coral sky, golden windows, mauve shade, warm stone and brick, glass that mirrors the sunset. */
(async function(){
const T=THREE,PP=window.POSTPROCESSING,V3=T.Vector3;
const $=id=>document.getElementById(id);
const prog=(t,f)=>{$('lt').textContent=t;$('lb').style.width=Math.round(f*100)+'%'};
const LOW=matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<700;
const Q=new URLSearchParams(location.search);

/* ---------- deterministic random ---------- */
let seed=20261217;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const h2=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const ix=Math.floor(x),iz=Math.floor(z);let fx=x-ix,fz=z-iz;fx=fx*fx*(3-2*fx);fz=fz*fz*(3-2*fz);
 return lerp(lerp(h2(ix,iz),h2(ix+1,iz),fx),lerp(h2(ix,iz+1),h2(ix+1,iz+1),fx),fz)};
const fbm=(x,z)=>{let s=0,a=.5;for(let i=0;i<5;i++){s+=a*vn(x,z);x=x*2.03+17.1;z=z*2.03+9.2;a*=.5}return s};

/* ---------- load the model bank ---------- */
prog('Loading the city…',.05);
async function loadBank(){
 const r=await fetch('city.txt');if(!r.ok)throw new Error('city data '+r.status);
 const t64=(await r.text()).trim();let b=Uint8Array.from(atob(t64),c=>c.charCodeAt(0));
 if(b[0]===0x1f&&b[1]===0x8b){const s=new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'));b=new Uint8Array(await new Response(s).arrayBuffer())}
 const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);const hl=dv.getUint32(4,true);
 const man=JSON.parse(new TextDecoder().decode(b.subarray(8,8+hl)));return {man,buf:b.buffer,base:b.byteOffset+8+hl};
}
const BANK=await loadBank();
prog('Painting the buildings…',.35);

const s2l=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
const hex=h=>new T.Color(h);
/* classes: 0 keep, 1 wall (takes the building's tint), 2 trim, 3 glass, 4 roof/dark, 5 shop glow, 6 foliage */
function classify(r,g,b){
 const L=.299*r+.587*g+.114*b,mx=Math.max(r,g,b),mn=Math.min(r,g,b),S=(mx-mn)/(mx+1e-5);
 if(b>r+.08&&b>=g&&S>.12)return[3,.55+.45*L];
 if(S<.22){if(L>.66)return[1,clamp(L/.9,.7,1.08)];if(L>.36)return[2,clamp(L/.55,.7,1.2)];return[4,clamp(L/.3,.6,1.3)]}
 if(g>r&&g>b)return[6,clamp(L/.55,.6,1.3)];
 if(r>b&&g>b&&L>.55&&r-b>.25)return[5,1];
 return[0,1];
}
const PAL={glass:hex('#c4b2bd'),trim:hex('#8f7a86'),roof:hex('#4f3c48'),leaf:hex('#6c8a45'),shop:hex('#ffb35c')};
const GEO={};
function geo(name){
 if(GEO[name])return GEO[name];
 const m=BANK.man[name];if(!m)throw new Error('no model '+name);
 const n=m.vc,dv=new DataView(BANK.buf,BANK.base+m.vo,n*16);
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),K=new Float32Array(n);
 for(let i=0;i<n;i++){const o=i*16;
  for(let k=0;k<3;k++){P[i*3+k]=dv.getInt16(o+k*2,true)*m.s;N[i*3+k]=dv.getInt8(o+8+k)/127}
  const r=dv.getUint8(o+12)/255,g=dv.getUint8(o+13)/255,b=dv.getUint8(o+14)/255;
  const [c,s]=classify(r,g,b);K[i]=c;let col;
  if(c===1)col=[s,s,s];
  else if(c===2)col=[s,s,s];
  else if(c===3)col=[PAL.glass.r*s,PAL.glass.g*s,PAL.glass.b*s];
  else if(c===4)col=[PAL.roof.r*s,PAL.roof.g*s,PAL.roof.b*s];
  else if(c===6)col=[PAL.leaf.r*s,PAL.leaf.g*s,PAL.leaf.b*s];
  else if(c===5)col=[PAL.shop.r,PAL.shop.g,PAL.shop.b];
  else {const w=.3;col=[s2l(lerp(r,.77,w)),s2l(lerp(g,.48,w)),s2l(lerp(b,.38,w))]}
  C[i*3]=col[0];C[i*3+1]=col[1];C[i*3+2]=col[2];
 }
 const I=new Uint16Array(BANK.buf.slice(BANK.base+m.io,BANK.base+m.io+m.ic*2));
 /* each window pane = one connected patch of glass triangles; it gets one random number, so it lights up whole */
 const par=new Int32Array(n);for(let i=0;i<n;i++)par[i]=i;const fd=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
 for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];if(K[a]===3&&K[b]===3&&K[c]===3){par[fd(b)]=fd(a);par[fd(c)]=fd(a)}}
 const box=new Map();for(let i=0;i<n;i++){if(K[i]!==3)continue;const r=fd(i);let bb=box.get(r);if(!bb){bb=[1e9,-1e9,1e9,-1e9,1e9,-1e9];box.set(r,bb)}
  const x=P[i*3],y=P[i*3+1],z=P[i*3+2];bb[0]=Math.min(bb[0],x);bb[1]=Math.max(bb[1],x);bb[2]=Math.min(bb[2],y);bb[3]=Math.max(bb[3],y);bb[4]=Math.min(bb[4],z);bb[5]=Math.max(bb[5],z)}
 const Wn=new Float32Array(n).fill(-1);const rv=new Map();
 for(let i=0;i<n;i++){if(K[i]!==3)continue;const r=fd(i),bb=box.get(r);const big=(bb[3]-bb[2])>.7||Math.max(bb[1]-bb[0],bb[5]-bb[4])>1.;
  if(big)continue;if(!rv.has(r))rv.set(r,h2(r*.731+n*.013,bb[2]*9.1+bb[0]*3.7));Wn[i]=rv.get(r)}
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));
 g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('cls',new T.BufferAttribute(K,1));g.setAttribute('win',new T.BufferAttribute(Wn,1));
 g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();g.userData={min:m.min,max:m.max};
 return GEO[name]=g;
}

/* ---------- renderer, scene, light ---------- */
const cv=$('world');
const renderer=new T.WebGLRenderer({canvas:cv,antialias:!PP,stencil:false,powerPreference:'high-performance'});
let DPR=Math.min(devicePixelRatio||1,LOW?1.5:2);renderer.setPixelRatio(DPR);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=PP?T.NoToneMapping:T.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(38,1,3,40000);

const SUN_AZ=-1.2,SUN_EL=.1;// sun sits behind the tower, a little to the right, low over the sea
const SUN=new V3(Math.cos(SUN_AZ)*Math.cos(SUN_EL),Math.sin(SUN_EL),Math.sin(SUN_AZ)*Math.cos(SUN_EL)).normalize();
const FOG=hex('#d58f98'),FOGSUN=hex('#ffc98c');
scene.fog=new T.FogExp2(FOG,.00022);
const U={uSun:{value:SUN},uTime:{value:0}};
const SKYFN=`
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec3 toLin(vec3 c){return pow(c,vec3(2.2));}
vec3 skyCol2(vec3 d,vec3 sun,float t,float camt);
vec3 skyCol(vec3 d,vec3 sun,float t){return skyCol2(d,sun,t,1.);}
vec3 skyCol2(vec3 d,vec3 sun,float t,float camt){
 float h=d.y;
 vec3 top=vec3(.62,.48,.68),mid=vec3(.88,.56,.6),low=vec3(.98,.68,.56),hor=vec3(1.,.84,.6);
 vec3 c=mix(hor,low,smoothstep(-.02,.08,h));c=mix(c,mid,smoothstep(.08,.3,h));c=mix(c,top,smoothstep(.3,.95,h));
 if(h<0.)c=mix(hor,vec3(.86,.6,.56),smoothstep(0.,-.25,h));
 float s=max(dot(d,sun),0.);
 c+=vec3(1.,.7,.42)*(pow(s,6.)*.22+pow(s,48.)*.38);
 vec2 uv=d.xz/max(h+.1,.04);vec2 cu=vec2(uv.x*.5,uv.y*1.4);
 float cl=fbm(cu*.85+vec2(t*.003,0.))+.4*fbm(cu*3.2-vec2(t*.002,4.));
 float band=smoothstep(.03,.1,h)*(1.-smoothstep(.45,.75,h));
 float cm=smoothstep(.62,.84,cl)*band;
 float rim=smoothstep(.9,1.08,cl);
 vec3 cc=mix(vec3(.9,.42,.44),vec3(.95,.6,.58),smoothstep(.1,.5,h));
 cc=mix(cc,vec3(1.,.8,.56),clamp(pow(s,3.)*1.3+rim*.4,0.,1.));
 cc*=1.-.12*smoothstep(.9,.75,cl);
 c=mix(c,cc,cm*.9*camt);
 float st=smoothstep(.6,.7,fbm(vec2(uv.x*.22,uv.y*6.)+3.))*smoothstep(.004,.025,h)*(1.-smoothstep(.06,.13,h));
 c=mix(c,vec3(.92,.5,.48),st*.55);
 c=toLin(c);float sd=smoothstep(.9982,.9988,s);c=mix(c,vec3(5.,3.9,2.4),sd);
 return c;
}`;
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,
 vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}`,
 fragmentShader:`uniform vec3 uSun;uniform float uTime;varying vec3 vD;${SKYFN}void main(){gl_FragColor=vec4(skyCol(normalize(vD),uSun,uTime),1.);}`});
const sky=new T.Mesh(new T.SphereGeometry(30000,48,24),skyMat);sky.frustumCulled=false;scene.add(sky);

/* sky light: the sunset itself becomes the ambient light and what glass reflects */
const pm=new T.PMREMGenerator(renderer);
const envScene=new T.Scene();envScene.add(new T.Mesh(new T.SphereGeometry(100,48,24),skyMat));
const ENV=pm.fromScene(envScene,0,.1,1000).texture;scene.environment=ENV;

const sunL=new T.DirectionalLight(hex('#ffc28c'),2.3);
sunL.castShadow=true;const SM=LOW?2048:4096;sunL.shadow.mapSize.set(SM,SM);
const sc=sunL.shadow.camera;sc.left=-1800;sc.right=1800;sc.top=1800;sc.bottom=-1800;sc.near=10;sc.far=6000;
sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.6;
sunL.position.copy(SUN).multiplyScalar(3500).add(new V3(100,0,250));sunL.target.position.set(100,0,250);
scene.add(sunL,sunL.target);
scene.add(new T.HemisphereLight(hex('#9a8fd0'),hex('#6a4658'),.85));

/* every lit material shares one patch: world position, sun-tinted aerial haze */
const UF={uFogSun:{value:FOGSUN},uSunDir:{value:SUN},uLit:{value:.3},uWin:{value:new T.Color(1,.4,.09).multiplyScalar(1.05)},uTime:U.uTime};
function haze(sh,inst){
 Object.assign(sh.uniforms,UF);
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;')
  .replace('#include <fog_vertex>','#include <fog_vertex>\n'+(inst?'vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;':'vWP=(modelMatrix*vec4(transformed,1.)).xyz;'));
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform vec3 uFogSun;uniform vec3 uSunDir;')
  .replace('#include <fog_fragment>',`#ifdef USE_FOG
  vec3 vdir=normalize(vWP-cameraPosition);float sunf=pow(max(dot(vdir,uSunDir),0.),5.);
  float fogF=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
  fogF=max(fogF,0.);fogF*=1.-.35*smoothstep(0.,600.,vWP.y)*0.;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uFogSun,sunf),fogF);
 #endif`);
}

/* building material: walls take a per-building tint, glass mirrors the sky, some windows glow gold */
function buildingMat(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,envMapIntensity:.45});
 m.onBeforeCompile=sh=>{
  haze(sh,true);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float cls;attribute float win;attribute vec3 aTint;attribute float aSeed;attribute float aNeon;flat varying float vNeon;flat varying float vCls;varying vec3 vTint;flat varying float vSeed;varying vec3 vLN;flat varying float vWin;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvCls=cls;vWin=win;vNeon=aNeon;vTint=aTint;vSeed=aSeed;vLN=normalize(mat3(instanceMatrix)*objectNormal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nflat varying float vNeon;flat varying float vCls;varying vec3 vTint;flat varying float vSeed;varying vec3 vLN;flat varying float vWin;uniform float uLit;uniform vec3 uWin;\nfloat hh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}')
   .replace('#include <color_fragment>',`#include <color_fragment>
   bool isWall=vCls>.5&&vCls<1.5,isTrim=vCls>1.5&&vCls<2.5,isGlass=vCls>2.5&&vCls<3.5,isShop=vCls>4.5&&vCls<5.5;
   if(isWall)diffuseColor.rgb*=vTint;
   if(isGlass)diffuseColor.rgb*=mix(vec3(1.),vTint*1.2,.65);
   if(isTrim)diffuseColor.rgb*=mix(vTint,vec3(dot(vTint,vec3(.3333))),.45)*.62;`)
   .replace('#include <roughnessmap_fragment>','bool isGold=vCls>6.5&&vCls<7.5;float roughnessFactor=isGlass?.2:isGold?.28:roughness;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=isGlass?.92:isGold?1.:metalness;')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(isGlass&&vWin>=0.){
    float h=fract(vWin*13.71+vSeed*5.37);
    float on=step(h,uLit*(.45+vSeed*1.1));
    totalEmissiveRadiance+=uWin*on*(.55+.8*fract(vWin*31.3+vSeed));
   }
   if(isShop)totalEmissiveRadiance+=uWin*.4;
   if(vNeon>0.&&(isGlass||isTrim)){float k=smoothstep(vNeon-34.,vNeon-6.,vWP.y);totalEmissiveRadiance+=mix(vec3(2.2,.35,1.7),vec3(.35,2.1,1.25),step(.5,fract(vSeed*7.)))*k*.8;}
   if(isGold)totalEmissiveRadiance+=vec3(.9,.5,.16)*.35;
   if(vCls>7.5)totalEmissiveRadiance+=mix(vec3(2.4,.45,1.9),vec3(.5,2.4,1.4),step(.5,fract(vSeed*7.)))*.9;`);
 };
 return m;
}
const BMAT=buildingMat();

/* ---------- the land: peninsula between the bay and the river, hills beyond the water ---------- */
prog('Shaping the land…',.5);
const C0=new V3(0,0,-150);// the tower
/* the seven arrondissements, placed as in the approved style frame */
const DIST=[
 {id:'forge',x:-640,z:440,r:260,ground:'#8f7d74'},
 {id:'hearth',x:-1140,z:730,r:330,ground:'#80995a'},
 {id:'atelier',x:-120,z:760,r:240,ground:'#b59c8c'},
 {id:'roots',x:740,z:690,r:290,ground:'#b9a084'},
 {id:'clock',x:810,z:190,r:215,ground:'#c3ae97'},
 {id:'library',x:1190,z:-90,r:225,ground:'#93a067'},
 {id:'temple',x:1300,z:-450,r:235,ground:'#d9ccb9'}];
const edgeR=(d,x,z)=>{if(d.id==='clock'||d.id==='temple')return d.r;const a=Math.atan2(z-d.z,x-d.x);
 return d.r*(1+.12*Math.sin(a*3+d.x*.01)+.08*Math.sin(a*5+d.z*.013)+.3*(fbm(x*.004+d.r*.01,z*.004)-.5))};
/* how built-up a spot between districts is: 1 = dense outskirts, 0 = open country */
const fabric=(x,z)=>{let m=sstep(CITY_R0+480,CITY_R0+40,Math.hypot(x-C0.x,z-C0.z));
 for(const d of DIST)m=Math.max(m,sstep(d.r+420,d.r,Math.hypot(x-d.x,z-d.z)));return m*(.45+.9*fbm(x*.0035+7,z*.0035))};
const CITY_R0=560;
const flatMask=(x,z)=>{let m=0;for(const d of DIST)m=Math.max(m,sstep(d.r+260,d.r*.8,Math.hypot(x-d.x,z-d.z)));return m};
const RIVP=[[250,2000],[290,1300],[330,800],[400,380],[500,40],[640,-300],[820,-620],[1000,-900]].map(p=>new V3(p[0],0,p[1]));
const rcurve=new T.CatmullRomCurve3(RIVP);const RS=rcurve.getSpacedPoints(400);
function riverD(x,z){let best=1e9,bi=0;for(let i=0;i<RS.length-1;i++){const a=RS[i],b=RS[i+1];const dx=b.x-a.x,dz=b.z-a.z;
 const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);const ex=a.x+dx*t-x,ez=a.z+dz*t-z;const d=ex*ex+ez*ez;if(d<best){best=d;bi=i}}
 return [Math.sqrt(best),bi/(RS.length-1)]}
const RW=t=>46+30*t;// river half width
function shoreZ(x){return -760+110*Math.sin(x*.0016+.8)+50*Math.sin(x*.0047)}
function landness(x,z){
 let s=z-shoreZ(x);
 const bx=(x+820)/560,bz=(z+300)/600;const bay=(1-(bx*bx+bz*bz))*420;s=Math.min(s,-bay);
 const far=-(z+3100+260*Math.sin(x*.0009+1.3)+120*Math.sin(x*.0031));
 const left=Math.min(-x-1650+300*Math.sin(z*.002),z+2600);
 const right=Math.min(x-1500+250*Math.sin(z*.0023),z+2400);
 return Math.max(s,far,left,right);
}
const HCACHE=new Map();
function H(x,z){
 const L=landness(x,z);
 let h=L>0?lerp(-3,5,sstep(0,12,L)):lerp(-3,-26,sstep(0,180,-L));
 if(L>0){
  const dc=Math.hypot(x-C0.x,z-C0.z);
  const hill=sstep(1200,2600,dc)*(fbm(x*.0011,z*.0011)*1.4-.3)*300+sstep(2400,5000,dc)*fbm(x*.0005+4,z*.0005)*380;
  h+=(Math.max(0,hill)*sstep(20,300,L)+sstep(0,200,L)*fbm(x*.004,z*.004)*6)*(1-flatMask(x,z));
 }
 const [rd,rt]=riverD(x,z),hw=RW(rt);
 if(rd<hw*3){const bank=sstep(hw*.7,hw*1.35,rd);h=Math.min(h,lerp(-14,5,bank)+Math.max(0,rd-hw*1.5)*.25)}
 return h;
}
const SEG=LOW?240:360,TS=10000;
const tg=new T.PlaneGeometry(TS,TS,SEG,SEG);tg.rotateX(-Math.PI/2);
{const p=tg.attributes.position,col=new Float32Array(p.count*3);
 const cUrb=hex('#b49a8a'),cGrass=hex('#6f8a4e'),cDry=hex('#9a9457'),cSand=hex('#d6b08a'),cDeep=hex('#5b5470'),cHill=hex('#857891'),tmp=new T.Color();
 for(let i=0;i<p.count;i++){
  // denser near the city: warp the grid toward the centre
  let x=p.getX(i),z=p.getZ(i);const r=Math.hypot(x,z),k=r/(TS/2);const w=Math.pow(k,1.6)*(TS/2)/Math.max(r,1e-3);
  x*=r>1?w:1;z*=r>1?w:1;z+=C0.z*(1-k);
  const h=H(x,z);p.setXYZ(i,x,h,z);
  const dc=Math.hypot(x-C0.x,z-C0.z),L=landness(x,z),[rd]=riverD(x,z);
  const n=fbm(x*.006,z*.006);
  tmp.copy(cGrass).lerp(cDry,clamp(n*1.3-.35,0,1));
  if(h>30)tmp.lerp(cHill,sstep(30,160,h));
  tmp.lerp(cUrb,sstep(620,540,dc)*sstep(10,50,L));
  tmp.lerp(cUrb,clamp(fabric(x,z)*1.1-.25,0,.75)*sstep(10,50,L));
  for(const d of DIST){const dd=Math.hypot(x-d.x,z-d.z);if(dd>d.r*1.6)continue;const w=sstep(20,-40,dd-edgeR(d,x,z))*sstep(5,30,L)*.7;if(w>0)tmp.lerp(d.gc||(d.gc=hex(d.ground)),w)}
  if(h<3.5)tmp.lerp(cSand,sstep(3.5,0,h));
  if(h<-1)tmp.lerp(cDeep,sstep(-1,-12,h));
  col[i*3]=tmp.r;col[i*3+1]=tmp.g;col[i*3+2]=tmp.b;
 }
 tg.setAttribute('color',new T.BufferAttribute(col,3));tg.computeVertexNormals();}
const groundMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.6});
groundMat.onBeforeCompile=sh=>haze(sh,false);
const ground=new T.Mesh(tg,groundMat);ground.receiveShadow=true;scene.add(ground);

/* water: the sea and the river share one shader that mirrors the sunset */
const waterMat=new T.ShaderMaterial({fog:false,uniforms:{...U,uFog:{value:FOG},uFogSun:{value:FOGSUN},uDen:{value:.00022}},
 vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 uSun;uniform float uTime;uniform vec3 uFog;uniform vec3 uFogSun;uniform float uDen;varying vec3 vW;${SKYFN}
 void main(){
  vec2 p=vW.xz;float t=uTime;
  vec2 g=vec2(cos(p.x*.03+t*.6),cos(p.y*.026-t*.5))*.03;
  g+=vec2(vn(p*.05+t*.25)-.5,vn(p*.05-t*.2+7.)-.5)*.07;
  g+=vec2(vn(p*.22-t*.6)-.5,vn(p*.2+t*.5+3.)-.5)*.035;
  vec3 n=normalize(vec3(g.x,1.,g.y));
  vec3 v=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);
  n=normalize(mix(n,vec3(0,1,0),smoothstep(600.,6000.,dist)*.85));
  vec3 r=reflect(-v,n);r.y=abs(r.y);
  float fr=.05+.95*pow(1.-max(dot(n,v),0.),5.);
  vec3 base=toLin(vec3(.30,.27,.45));
  vec3 c=mix(base,skyCol2(r,uSun,uTime,.3),.22+fr*.62);
  float sp=pow(max(dot(r,uSun),0.),220.)*6.+pow(max(dot(r,uSun),0.),20.)*.35;
  c+=toLin(vec3(1.,.8,.5))*sp;
  float fo=1.-exp(-pow(uDen*dist,2.));
  vec3 vd=-v;float sunf=pow(max(dot(vd,uSun),0.),5.);
  c=mix(c,mix(uFog,uFogSun,sunf),fo);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const water=new T.Mesh(new T.PlaneGeometry(60000,60000),waterMat);water.rotation.x=-Math.PI/2;water.position.y=0;scene.add(water);

/* ---------- streets ---------- */
prog('Laying the streets…',.6);
const PITCH=54,ST=12;// block pitch and street width
const roadP=[],roadI=[];
function quad(ax,az,bx,bz,w,y){const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2;const o=roadP.length/3;
 roadP.push(ax+nx,y,az+nz,ax-nx,y,az-nz,bx+nx,y,bz+nz,bx-nx,y,bz-nz);roadI.push(o,o+2,o+1,o+1,o+2,o+3)}
const CITY_R=CITY_R0,LODR=LOW?420:560;
const okLand=(x,z,m)=>landness(x,z)>m&&riverD(x,z)[0]>RW(riverD(x,z)[1])*1.25+m*.5;
for(let gx=-30;gx<=30;gx++)for(let gz=-30;gz<=30;gz++){
 const x=gx*PITCH,z=C0.z+gz*PITCH;
 for(const [bx,bz] of [[x+PITCH,z],[x,z+PITCH]]){
  const mx=(x+bx)/2,mz=(z+bz)/2;if(Math.hypot(mx-C0.x,mz-C0.z)>CITY_R)continue;
  if(!okLand(mx,mz,6)||!okLand(x,z,2)||!okLand(bx,bz,2))continue;
  quad(x,z,bx,bz,ST,H(mx,mz)+.35);
 }
}
for(const a of [.62,2.45,4.1]){const cx=Math.cos(a),cz=Math.sin(a);let px=C0.x+cx*60,pz=C0.z+cz*60;
 for(let t=80;t<CITY_R;t+=20){const x=C0.x+cx*t,z=C0.z+cz*t;if(okLand(x,z,6)&&okLand(px,pz,6))quad(px,pz,x,z,20,Math.max(H(x,z),H(px,pz))+.45);px=x;pz=z}}
{const o=roadP.length/3,y=H(C0.x,C0.z)+.5,N=48;roadP.push(C0.x,y,C0.z);for(let i=0;i<=N;i++){const a=i/N*Math.PI*2;roadP.push(C0.x+Math.cos(a)*95,y,C0.z+Math.sin(a)*95)}
 for(let i=0;i<N;i++)roadI.push(o,o+2+i,o+1+i)}

/* ---------- buildings ---------- */
prog('Raising the towers…',.7);
const UNIT=14.5;// one Kenney unit in metres
const BATCH={},NEON=new Map();
setTimeout(()=>0);// model -> list of {m:Matrix4,tint:Color,seed}
function put(model,x,z,rot,sx,sy,sz,tint,y){
 (BATCH[model]=BATCH[model]||[]).push({x,z,rot,sx,sy,sz,tint,seed:rnd(),y:y??H(x,z)})}
const TOWERS=['com:building-skyscraper-a','com:building-skyscraper-b','com:building-skyscraper-c','com:building-skyscraper-d','com:building-skyscraper-e'];
const MIDS=['com:building-a','com:building-b','com:building-c','com:building-d','com:building-f','com:building-g','com:building-h','com:building-i','com:building-l','com:building-m'];
const BIGS=['com:building-j','com:building-k','com:building-n','com:building-e'];
const LOWD=['com:low-detail-building-a','com:low-detail-building-b','com:low-detail-building-c','com:low-detail-building-d','com:low-detail-building-e','com:low-detail-building-f','com:low-detail-building-g','com:low-detail-building-h','com:low-detail-building-i','com:low-detail-building-j','com:low-detail-building-k','com:low-detail-building-l','com:low-detail-building-m','com:low-detail-building-n'];
const T_TOWER=['#7f88a6','#9c90a0','#8e839c','#ad9d92','#76809f','#bba693'].map(hex);// slate glass, pale stone
const T_MID=['#d6b08c','#b97a58','#a05845','#e2c6a0','#93503f','#c8946e','#8e6472','#ead6b8','#b46e50','#c9a78a','#efe0c6','#9f7d8f'].map(hex);
const fp0=0;
const fp=name=>{const g=geo(name).userData;return [g.max[0]-g.min[0],g.max[1]-g.min[1],g.max[2]-g.min[2]]};
const LOT=(PITCH-ST)/2;// 21 m
/* three diagonal boulevards radiate from the tower; a round plaza at its foot */
const AVE=[.62,2.45,4.1].map(a=>[Math.cos(a),Math.sin(a)]);
const aveD=(x,z)=>{let m=1e9;for(const [cx,cz] of AVE){const px=x-C0.x,pz=z-C0.z,t=px*cx+pz*cz;if(t<0)continue;m=Math.min(m,Math.abs(px*cz-pz*cx))}return m};
const PLAZA=95;
function spireGeo(){const parts=[];const add=(g,cls)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,C=new Float32Array(n*3).fill(1),K=new Float32Array(n).fill(cls);g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('cls',new T.BufferAttribute(K,1));parts.push(g)};
 const a=new T.CylinderGeometry(.34,.5,1,4,1);a.rotateY(Math.PI/4);a.translate(0,.5,0);add(a,2);
 const b=new T.ConeGeometry(.3,1.6,4);b.rotateY(Math.PI/4);b.translate(0,1.8,0);add(b,7);
 const g=merge(parts);g.computeVertexNormals();g.userData={min:[-.5,0,-.5],max:[.5,2.6,.5]};return g}
function neonGeo(){const ps=[];for(let f=0;f<4;f++){const b=new T.BoxGeometry(1,.16,.06).toNonIndexed();b.translate(0,.08,.47);b.rotateY(f*Math.PI/2);ps.push(b)}
 let g=new T.BufferGeometry();{let n=0;for(const b of ps)n+=b.attributes.position.count;for(const [k,sz] of [['position',3],['normal',3]]){const a=new Float32Array(n*sz);let o=0;for(const b of ps){a.set(b.attributes[k].array,o);o+=b.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,sz))}}const n=g.attributes.position.count;
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(.2),3));g.setAttribute('cls',new T.BufferAttribute(new Float32Array(n).fill(8),1));g.setAttribute('win',new T.BufferAttribute(new Float32Array(n).fill(-1),1));g.userData={min:[-.5,0,-.5],max:[.5,.16,.5]};return g}
GEO.spire=spireGeo();GEO.neon=neonGeo();
for(let gx=-30;gx<30;gx++)for(let gz=-30;gz<30;gz++){
 const bx=gx*PITCH+PITCH/2,bz=C0.z+gz*PITCH+PITCH/2;// block centre
 const dc=Math.hypot(bx-C0.x,bz-C0.z);if(dc>CITY_R)continue;
 if(Math.abs(bx-C0.x)<PITCH*.6&&Math.abs(bz-C0.z)<PITCH*.6)continue;// the tower's block
 if(!okLand(bx,bz,22))continue;
 const core=Math.max(0,1-dc/360);// 1 at the tower, 0 at 360 m
 if(dc<PLAZA+30)continue;
 const mid=sstep(900,560,dc);
 // parks: a few blocks stay green
 if(dc>380&&h2(gx*3.1,gz*7.7)>.93){for(let k=0;k<5;k++)put(pick(['sub:tree-large','sub:tree-small']),bx+(rnd()-.5)*36,bz+(rnd()-.5)*36,rnd()*6.3,UNIT*1.1,UNIT*(1+rnd()*.5),UNIT*1.1,hex('#ffffff'));continue}
 if(core<=0&&dc<LODR&&rnd()<.22){// one big building fills the block
  const m=pick(BIGS),f=fp(m);const s=Math.min((PITCH-ST)/(f[0]*UNIT),(PITCH-ST)/(f[2]*UNIT))*UNIT*.98;
  put(m,bx,bz,Math.floor(rnd()*4)*Math.PI/2,s,s*(1+rnd()*.5*mid),s,pick(T_MID));continue}
 for(const [ox,oz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  const x=bx+ox*LOT/2,z=bz+oz*LOT/2;if(!okLand(x,z,14))continue;
  if(aveD(x,z)<22||Math.hypot(x-C0.x,z-C0.z)<PLAZA+12)continue;
  const rot=(oz>0?0:Math.PI)+(rnd()<.5?0:(ox>0?-1:1)*Math.PI/2*0);
  const d=Math.hypot(x-C0.x,z-C0.z),c=Math.max(0,1-d/360);
  if(c>0&&rnd()<.35+c*.75){
   const m=pick(TOWERS),f=fp(m);const s=LOT/(Math.max(f[0],f[2])*UNIT)*UNIT*.98;
   const sy=s*(.7+2.9*Math.pow(c,1.15)*(.55+rnd()*.6));const tint=pick(T_TOWER),rot=Math.floor(rnd()*4)*Math.PI/2,y0=H(x,z);
   put(m,x,z,rot,s,sy,s,tint,y0);let top=y0+f[1]*sy;
   if(c>.25&&rnd()<.55){const s2=s*(.62+rnd()*.12),sy2=s*(.4+rnd()*.9*c);put(m,x,z,rot,s2,sy2,s2,tint,top);top+=f[1]*sy2;
    if(rnd()<.5){const s3=s2*.6;put(m,x,z,rot,s3,s*(.25+rnd()*.4),s3,tint,top);top+=f[1]*s*.4}}
   const r=rnd();
   if(c>.3&&r<.14)put('spire',x,z,rot,LOT*.24,LOT*(.45+rnd()*.6),LOT*.24,tint,top-1);
   if(c>.15&&r>.86)NEON.set(BATCH[m].length-1+'|'+m,top);
  }else if(d<LODR){
   const m=pick(MIDS),f=fp(m);const s=LOT/(Math.max(f[0],f[2])*UNIT)*UNIT*.97;
   const sy=s*(.8+mid*(.5+rnd()*.9)+c*1.2);
   put(m,x,z,rot,s,sy,s,pick(T_MID));
  }else{
   const m=pick(LOWD),f=fp(m);const s=LOT/(Math.max(f[0],f[2])*UNIT)*UNIT*.97;
   put(m,x,z,Math.floor(rnd()*4)*Math.PI/2,s,s*(.35+rnd()*.35),s,pick(T_MID));
  }
 }
}
/* boulevards: asphalt, double tree rows; the plaza: pale stone, a ring of trees */
for(const [cx,cz] of AVE){for(let t=PLAZA;t<CITY_R;t+=26){const x=C0.x+cx*t,z=C0.z+cz*t;if(!okLand(x,z,10))continue;
  for(const sd of [-1,1]){const px=x-cz*13*sd,pz=z+cx*13*sd;put(pick(['sub:tree-large','sub:tree-small']),px,pz,rnd()*6.3,UNIT*.95,UNIT*(1+rnd()*.3),UNIT*.95,hex('#fff'))}}
 const x1=C0.x+cx*PLAZA,z1=C0.z+cz*PLAZA,x2=C0.x+cx*CITY_R,z2=C0.z+cz*CITY_R;}
for(let i=0;i<22;i++){const a=i/22*Math.PI*2;put('sub:tree-large',C0.x+Math.cos(a)*(PLAZA-8),C0.z+Math.sin(a)*(PLAZA-8),rnd()*6.3,UNIT,UNIT*1.2,UNIT,hex('#fff'))}
/* trees along the river banks and the shore */
for(let i=0;i<RS.length;i+=2){const a=RS[i],b=RS[Math.min(RS.length-1,i+1)];const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
 for(const sd of [-1,1]){const hw=RW(i/RS.length)*1.45;const x=a.x-dz/l*hw*sd,z=a.z+dx/l*hw*sd;if(landness(x,z)<8)continue;
  put(pick(['sub:tree-large','sub:tree-small']),x,z,rnd()*6.3,UNIT*1.05,UNIT*(1+rnd()*.4),UNIT*1.05,hex('#fff'))}}

/* ---------- the seven arrondissements around MOODI ---------- */
prog('Building the seven districts…',.74);
/* procedural pieces share the bank's attributes: colour, class, window id */
function pgeo(parts){
 const list=[];
 for(const [g0,cls,col,w] of parts){const g=g0.index?g0.toNonIndexed():g0;const n=g.attributes.position.count,c=hex(col||'#ffffff');
  const C=new Float32Array(n*3);for(let i=0;i<n;i++){C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
  g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('cls',new T.BufferAttribute(new Float32Array(n).fill(cls),1));
  g.setAttribute('win',new T.BufferAttribute(new Float32Array(n).fill(w??-1),1));list.push(g)}
 let n=0;for(const g of list)n+=g.attributes.position.count;const out=new T.BufferGeometry();
 for(const [k,s] of [['position',3],['normal',3],['color',3],['cls',1],['win',1]]){const a=new Float32Array(n*s);let o=0;for(const g of list){a.set(g.attributes[k].array,o);o+=g.attributes[k].array.length}out.setAttribute(k,new T.BufferAttribute(a,s))}
 out.computeBoundingBox();const b=out.boundingBox;out.userData={min:b.min.toArray(),max:b.max.toArray()};out.computeBoundingSphere();return out;
}
const box=(w,h,d,x=0,y=0,z=0)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
const cyl=(r1,r2,h,seg,x=0,y=0,z=0)=>{const g=new T.CylinderGeometry(r1,r2,h,seg);g.translate(x,y,z);return g};
const prism=(w,h,len,x=0,y=0,z=0,alongX=false)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);if(alongX)g.rotateY(Math.PI/2);g.translate(x,y,z);return g};
const GLASS='#a99fb6';
/* old-town house: lime walls (tinted per house), terracotta gable, real window panes */
/* a window pane as a single flat quad: two triangles instead of twelve */
function pane(w,h,x,y,z,ry){const g=new T.PlaneGeometry(w,h);g.rotateY(ry);g.translate(x,y,z);return g}
function houseGeo(roof,W=10,D=12,Hh=9){const P=[[box(W,Hh,D,0,Hh/2,0),1],[prism(W+1.4,W*.48,D+1,0,Hh,0),0,roof],[box(1.1,3,1.1,W*.22,Hh+W*.32,D*.2),0,'#7d5548']];
 const fl=Math.max(1,Math.round(Hh/3.6)-0);
 for(let f=0;f<fl;f++){const y=2.4+f*3.4;if(y>Hh-1.2)break;
  for(const sd of [-1,1]){for(let k=0;k<2;k++)P.push([pane(1.3,1.7,sd*(W/2+.07),y,(k-.5)*D*.45,sd*Math.PI/2),3,GLASS,rnd()]);P.push([pane(1.3,1.7,0,y,sd*(D/2+.07),sd>0?0:Math.PI),3,GLASS,rnd()])}}
 return pgeo(P)}
function towerHouseGeo(){const P=[[box(8,26,8,0,13,0),1],[box(9,1.2,9,0,20,0),2],[cyl(0,6.6,9,4,0,30.5,0),0,'#a9472f']];P[2][0].rotateY(0);
 for(const sd of [-1,1])for(let f=0;f<5;f++){P.push([box(.3,2,1.2,sd*4.05,3+f*4,0),3,GLASS,rnd()]);P.push([box(1.2,2,.3,0,3+f*4,sd*4.05),3,GLASS,rnd()])}
 return pgeo(P)}
function craneGeo(){const C='#c4452f',P=[];for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5]])P.push([box(1.3,30,1.3,x,15,z),0,C]);
 P.push([box(12,2.2,12,0,31,0),0,C],[box(2.4,2.4,58,0,35,14),0,C],[box(2,2,18,0,35,-14),0,C],[box(4,4,4,0,30,-20),0,'#5b4d58'],[box(5,4,5,0,38,0),0,'#e9d7b8'],[box(.3,18,.3,0,26,38),0,'#3a3038']);
 for(let k=0;k<4;k++)P.push([box(12,.8,.8,0,8+k*6,-5),0,C],[box(12,.8,.8,0,8+k*6,5),0,C]);return pgeo(P)}
function greenhouseGeo(){const P=[[box(14,3,20,0,1.5,0),1],[box(13.6,5,19.6,0,5.5,0),3,GLASS],[prism(14.4,5,20.4,0,8,0),3,GLASS]];
 for(let k=0;k<6;k++)P.push([box(14.6,.5,.5,0,8.2,-9+k*3.6),2]);return pgeo(P)}
function clockTowerGeo(){const S='#ffffff',P=[[box(16,6,16,0,3,0),1],[box(13,40,13,0,26,0),1],[box(14.4,1.4,14.4,0,46,0),2],[box(11,15,11,0,54,0),1],[box(12.4,1.2,12.4,0,62,0),2]];
 for(let f=0;f<4;f++){const g=cyl(4,4,.6,28,0,0,0);g.rotateX(Math.PI/2);g.translate(0,54,5.7);g.rotateY(f*Math.PI/2);P.push([g,5,'#ffe7b3']);
  const r=cyl(4.6,4.6,.4,28,0,0,0);r.rotateX(Math.PI/2);r.translate(0,54,5.55);r.rotateY(f*Math.PI/2);P.push([r,7,'#d9a54e'])}
 for(const sd of [-1,1])for(let f=0;f<6;f++){P.push([box(.3,3,1.6,sd*6.55,12+f*5.6,0),3,GLASS,rnd()]);P.push([box(1.6,3,.3,0,12+f*5.6,sd*6.55),3,GLASS,rnd()])}
 const roof=cyl(0,9.5,18,4,0,71.6,0);roof.rotateY(Math.PI/4);P.push([roof,0,'#5d9682'],[cyl(0,.9,14,6,0,87,0),7,'#e2b45c']);return pgeo(P)}
function libraryGeo(){const P=[[box(84,4,58,0,2,0),1],[box(76,22,46,0,15,0),1],[box(78,2,48,0,27,0),2],[cyl(19,19,12,32,0,32,0),1],[box(80,1.5,50,0,26.2,0),2]];
 const dome=new T.SphereGeometry(19.5,36,14,0,Math.PI*2,0,Math.PI/2);dome.translate(0,38,0);P.push([dome,0,'#6a9c8c']);
 P.push([cyl(2.6,2.6,6,12,0,60,0),1],[cyl(0,2.8,6,12,0,66,0),7,'#e2b45c']);
 for(let k=0;k<10;k++){P.push([cyl(1.5,1.7,20,12,-31.5+k*7,14,28),1])}P.push([box(74,3,10,0,25.5,28),1],[prism(74,9,10,0,27,28,false),1]);
 for(const sd of [-1,1])for(let k=0;k<9;k++)P.push([box(.4,9,3.2,sd*38.1,14,-18+k*4.5),3,GLASS,rnd()]);
 for(let k=0;k<12;k++)P.push([box(3.2,9,.4,-33+k*6,14,-23.1),3,GLASS,rnd()]);
 for(let k=0;k<4;k++)P.push([box(84-k*3,1.2,6,0,.6+k*1.2,35+k*-1.5),1]);return pgeo(P)}
function stoaGeo(){const P=[[box(44,3,16,0,1.5,0),1],[box(42,10,2,0,8,-6),1],[box(46,1.6,18,0,14,0),1],[box(44,1,16,0,15.3,0),2]];
 for(let k=0;k<11;k++)P.push([cyl(.9,1.05,10,12,-20+k*4,8,6),1]);for(let k=0;k<6;k++)P.push([box(3,5,.3,-15+k*6,7,-4.85),3,GLASS,rnd()]);return pgeo(P)}
function unitGeo(kind){const g=kind==='disc'?cyl(.5,.5,1,40,0,.5,0):box(1,1,1,0,.5,0);return pgeo([[g,kind==='pool'?3:1]])}
function bridgeGeo(L){const S='#d6c2a6',P=[[box(L,2.4,18,0,10,0),0,S],[box(L,1.6,.8,0,12,8.6),2],[box(L,1.6,.8,0,12,-8.6),2]];
 const n=3,sp=L/n;for(let k=0;k<n;k++){const x=-L/2+sp*(k+.5);const a=new T.TorusGeometry(sp*.42,1.6,6,18,Math.PI);a.scale(1,.55,6.5);a.translate(x,9-sp*.42*.55+.8,0);P.push([a,0,S]);
  if(k>0)P.push([box(5,14,18,-L/2+sp*k,3,0),0,S])}P.push([box(6,14,18,-L/2+2,3,0),0,S],[box(6,14,18,L/2-2,3,0),0,S]);return pgeo(P)}
Object.assign(GEO,{zinc:houseGeo('#6e6579'),zinc2:houseGeo('#5d5a6e',9,10,12),zinc3:houseGeo('#7a7080',12,9,7),house:houseGeo('#b8553b'),house2:houseGeo('#9c4533',9,10,12),house3:houseGeo('#c4673f',12,9,7),towerhouse:towerHouseGeo(),
 crane:craneGeo(),greenhouse:greenhouseGeo(),clocktower:clockTowerGeo(),library:libraryGeo(),stoa:stoaGeo(),
 block:unitGeo('block'),disc:unitGeo('disc'),pool:unitGeo('pool')});
const D=Object.fromEntries(DIST.map(d=>[d.id,d]));
const inD=(d,x,z,m=0)=>Math.hypot(x-d.x,z-d.z)<edgeR(d,x,z)-m;
const ok=(x,z,m=12)=>okLand(x,z,m);
const tree=(x,z,k=1,dark)=>put(dark?'sub:tree-small':pick(['sub:tree-large','sub:tree-small']),x,z,rnd()*6.3,UNIT*k,UNIT*k*(1+rnd()*.35),UNIT*k,hex('#fff'));
const fitS=(m,size)=>{const f=fp(m);return size/Math.max(f[0],f[2])};
function road(ax,az,bx,bz,w=10){if(!ok((ax+bx)/2,(az+bz)/2,3))return;quad(ax,az,bx,bz,w,Math.max(H(ax,az),H(bx,bz),H((ax+bx)/2,(az+bz)/2))+.4)}
function polyRoad(pts,w){for(let i=0;i<pts.length-1;i++)road(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],w)}

/* FORGE — brick warehouses, chimneys and tanks; piers into the bay with red cranes and containers */
{const d=D.forge,P=64,IND=['ind:building-a','ind:building-b','ind:building-c','ind:building-d','ind:building-e','ind:building-g','ind:building-l','ind:building-m','ind:building-q','ind:building-r','ind:building-t'];
 const TF=['#a9503d','#93432f','#b8674a','#7f5f5f','#c08060','#8a4a3a','#9e8576'].map(hex);
 for(let x=d.x-d.r;x<=d.x+d.r;x+=P)for(let z=d.z-d.r;z<=d.z+d.r;z+=P){if(!inD(d,x,z))continue;road(x,z,x+P,z,11);road(x,z,x,z+P,11)}
 for(let x=d.x-d.r+P/2;x<d.x+d.r;x+=P)for(let z=d.z-d.r+P/2;z<d.z+d.r;z+=P){if(!inD(d,x,z,20)||!ok(x,z,20))continue;
  const r=rnd();if(r<.1){put('ind:detail-tank',x-10,z,0,UNIT*1.6,UNIT*1.6,UNIT*1.6,hex('#d8d0c8'));put('ind:detail-tank',x+12,z+6,0,UNIT*1.3,UNIT*1.3,UNIT*1.3,hex('#d8d0c8'));continue}
  const m=pick(IND),s=fitS(m,P-16);put(m,x,z,Math.floor(rnd()*4)*Math.PI/2,s,s*(.9+rnd()*.5),s,pick(TF));
  if(rnd()<.3)put(pick(['ind:chimney-large','ind:chimney-medium']),x+(rnd()-.5)*30,z+(rnd()-.5)*30,0,UNIT*1.2,UNIT*(1.6+rnd()),UNIT*1.2,hex('#a85a46'))}
 // quay: march north from the district to the bay edge, build piers out into the water
 const CONT=['wat:cargo-container-a','wat:cargo-container-b','wat:cargo-container-c','wat:cargo-pile-a','wat:cargo-pile-b'];
 for(let x=d.x-d.r*.8;x<=d.x+d.r*.8;x+=95){let z=d.z;while(z>d.z-900&&landness(x,z)>0)z-=6;if(z<=d.z-900)continue;
  const L=80,cz=z-L/2+8;put('block',x,cz,0,18,4,L,hex('#8c7a70'),-1.5);
  put('crane',x+(rnd()<.5?-11:11),cz-L*.15,Math.PI,1,1,1,hex('#fff'),2.5);
  for(let k=0;k<4;k++){const m=pick(CONT);if(BANK.man[m])put(m,x+(rnd()-.5)*8,cz+L*.15+k*9,Math.PI/2,UNIT*.9,UNIT*.9,UNIT*.9,hex('#fff'),2.5)}
  if(rnd()<.6){const m=pick(['wat:ship-cargo-a','wat:ship-cargo-b','wat:boat-tug-a']);if(BANK.man[m]){const s=fitS(m,m.includes('tug')?26:70);put(m,x+(rnd()<.5?-24:24),cz-6,Math.PI/2*(rnd()<.5?1:-1),s,s,s,hex('#f0e2d0'),0)}}
  road(x,z+8,x,z+40,10)}
}

/* HEARTH — warm houses along winding lanes, gardens and trees */
{const d=D.hearth,HS=['sub:building-type-a','sub:building-type-c','sub:building-type-e','sub:building-type-g','sub:building-type-h','sub:building-type-i','sub:building-type-j','sub:building-type-k','sub:building-type-l','sub:building-type-o','sub:building-type-p','sub:building-type-r','sub:building-type-s','sub:building-type-u'];
 const TH=['#f1e2c6','#e9cfa8','#f3d9c4','#d9c9a3','#ecd4b0','#e5c0a6','#cfd3b5'].map(hex);
 for(let i=0;i<7;i++){const z0=d.z-d.r+50+i*((2*d.r-100)/6);const lane=x=>z0+28*Math.sin(x*.009+i*1.7);const pts=[];
  for(let x=d.x-d.r;x<=d.x+d.r;x+=20){pts.push([x,lane(x)])}
  polyRoad(pts.filter(p=>inD(d,p[0],p[1],-10)),8);
  for(let x=d.x-d.r+20;x<d.x+d.r;x+=30+rnd()*8){const z=lane(x),dz=(lane(x+1)-lane(x-1))/2,a=Math.atan2(dz,1);
   for(const sd of [-1,1]){const hx=x-Math.sin(a)*20*sd*-1,hz=z+20*sd;if(!inD(d,hx,hz,10)||!ok(hx,hz,12))continue;
    if(LOW&&rnd()<.75){put(pick(['house','house3']),hx,hz,(sd>0?Math.PI:0)-a,1.1,1,1.1,pick(TH))}else{const m=pick(HS),s=fitS(m,17+rnd()*4);put(m,hx,hz,(sd>0?Math.PI:0)-a,s,s,s,pick(TH))}
    if(rnd()<.7)tree(hx+(rnd()-.5)*22,hz+sd*13,1.05)}}}
}

/* ATELIER — tilted grid of narrow, bright facades, glass-roofed studios */
{const d=D.atelier,th=.32,ca=Math.cos(th),sa=Math.sin(th),P=46;const rot=(u,v)=>[d.x+u*ca-v*sa,d.z+u*sa+v*ca];
 const TA=['#e8735c','#f2bb4e','#5fb3a6','#9a85d6','#ec94b8','#f5d9a3','#73a9da','#ef9150','#c7e08a','#f0eadc'].map(hex);
 const AS=['com:building-a','com:building-b','com:building-c','com:building-d','com:building-h','sub:building-type-k','sub:building-type-l','sub:building-type-r'];
 for(let u=-d.r;u<=d.r;u+=P)for(let v=-d.r;v<=d.r;v+=P){const [x,z]=rot(u,v),[x1,z1]=rot(u+P,v),[x2,z2]=rot(u,v+P);if(inD(d,x,z)){road(x,z,x1,z1,9);road(x,z,x2,z2,9)}}
 for(let u=-d.r+P/2;u<d.r;u+=P)for(let v=-d.r+P/2;v<d.r;v+=P){
  if(rnd()<.18){const [x,z]=rot(u,v);if(inD(d,x,z,20)&&ok(x,z,18))put('greenhouse',x,z,-th+(rnd()<.5?0:Math.PI/2),1.5,1.2+rnd()*.4,1.4,pick(TA));continue}
  for(const [ou,ov] of [[-9,-9],[9,-9],[-9,9],[9,9]]){const [x,z]=rot(u+ou,v+ov);if(!inD(d,x,z,10)||!ok(x,z,10))continue;
   const m=pick(AS),s=fitS(m,16);put(m,x,z,-th+(ov>0?0:Math.PI),s,s*(1+rnd()*.7),s,pick(TA))}}
}

/* ROOTS — the old town: tight terracotta roofs, winding lanes, bell towers */
{const d=D.roots,TR=['#ecd5ae','#e1bf92','#f1e0c0','#d6ac82','#e8c9a0','#f4e6cf','#d9b896'].map(hex);
 const lane=(x,z)=>Math.abs(Math.sin(x*.021+Math.sin(z*.017)*1.6))<.13||Math.abs(Math.sin(z*.019+Math.cos(x*.013)*1.4))<.11;
 for(let x=d.x-d.r;x<d.x+d.r;x+=19)for(let z=d.z-d.r;z<d.z+d.r;z+=17){const px=x+(rnd()-.5)*6,pz=z+(rnd()-.5)*6;
  if(!inD(d,px,pz,8)||!ok(px,pz,14)||lane(px,pz))continue;const k=.85+rnd()*.35;
  put(pick(['house','house','house2','house3']),px,pz,(rnd()-.5)*.5+(rnd()<.5?0:Math.PI/2),k,k*(.9+rnd()*.5),k,pick(TR))}
 for(let i=0;i<3;i++){const a=i*2.1+.4,x=d.x+Math.cos(a)*d.r*.45,z=d.z+Math.sin(a)*d.r*.45;if(ok(x,z,14))put('towerhouse',x,z,rnd(),1.2,1.3,1.2,hex('#efe0c4'))}
}

/* CLOCK — a round plaza, the clock tower, rings of pale stone houses */
{const d=D.clock,TC=['#efe4d2','#e4d3bb','#f4ecdc','#dcc8ae'].map(hex),y0=H(d.x,d.z);
 put('disc',d.x,d.z,0,150,1.2,150,hex('#d6c3aa'),y0-.4);put('clocktower',d.x,d.z,Math.PI/4,1,1,1,hex('#eadfcf'),y0+.6);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;tree(d.x+Math.cos(a)*58,d.z+Math.sin(a)*58,.9)}
 for(const R of [100,138,176]){const pts=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;pts.push([d.x+Math.cos(a)*(R-20),d.z+Math.sin(a)*(R-20)])}polyRoad(pts,9);
  const n=Math.floor(2*Math.PI*R/17);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;if(i%9===0)continue;const x=d.x+Math.cos(a)*R,z=d.z+Math.sin(a)*R;if(!ok(x,z,12))continue;
   put(pick(['house','house2']),x,z,-a+Math.PI/2,.95,.95+R/250+rnd()*.3,.95,pick(TC))}}
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.PI/12;road(d.x+Math.cos(a)*76,d.z+Math.sin(a)*76,d.x+Math.cos(a)*(d.r+20),d.z+Math.sin(a)*(d.r+20),10)}
}

/* LIBRARY — the domed hall faces MOODI across a formal garden; stone blocks around */
{const d=D.library,y0=H(d.x,d.z),face=Math.atan2(C0.x-d.x,C0.z-d.z);
 put('library',d.x,d.z,face,1,1,1,hex('#ece2d2'),y0+.3);
 const fx=Math.sin(face),fz=Math.cos(face);put('block',d.x+fx*86,d.z+fz*86,face,70,1,64,hex('#7e9a58'),y0-.2);
 for(let k=-3;k<=3;k++)for(const sd of [-1,1]){const t=56+Math.abs(k)*0+(k+3)*9;tree(d.x+fx*t+fz*34*sd,d.z+fz*t-fx*34*sd,.85,true)}
 put('pool',d.x+fx*90,d.z+fz*90,face,14,1,34,hex('#62b9b5'),y0+.2);
 const TL=['#e9dcc7','#ddc9ad','#efe5d6','#d3bfa3'].map(hex),MS=['com:building-a','com:building-c','com:building-d','com:building-h'];
 for(let x=d.x-d.r;x<d.x+d.r;x+=44)for(let z=d.z-d.r;z<d.z+d.r;z+=44){if(!inD(d,x,z,14)||Math.hypot(x-d.x,z-d.z)<100||!ok(x,z,16))continue;
  if(Math.hypot(x-(d.x+fx*90),z-(d.z+fz*90))<70)continue;const m=pick(MS),s=fitS(m,20);put(m,x,z,Math.round(face/(Math.PI/2))*Math.PI/2,s,s*(.9+rnd()*.3),s,pick(TL))}
}

/* TEMPLE — white terraces stepping up toward the sea view, colonnades, pools, cypresses */
{const d=D.temple,face=-.75,y0=H(d.x,d.z),TY=k=>y0+15*(k+1),sx=Math.cos(face),sz=-Math.sin(face),fx=Math.sin(face),fz=Math.cos(face);
 const at=(lx,lz)=>[d.x+sx*lx+fx*lz,d.z+sz*lx+fz*lz];
 for(let k=0;k<6;k++){const r=d.r*Math.pow(.8,k),base=k?TY(k-1):y0-8,top=TY(k);
  put('block',d.x,d.z,face,r*1.5,top-base,r*1.25,hex(k%2?'#efe2cf':'#dfcdb6'),base);
  const n=k<2?3:k<4?2:1;for(let i=0;i<n;i++){const [x,z]=at((i-(n-1)/2)*r*.46,r*.625-9);put('stoa',x,z,face,1,1,1,hex('#f6f0e6'),top)}
  if(k<5)for(const sd of [-1,1]){const [x,z]=at(sd*r*.68,0);put('pool',x,z,face,r*.1,.6,r*.5,hex('#5cc2c0'),top+.1)}
  else{const [x,z]=at(0,-r*.1);put('pool',x,z,face,r*.6,.6,r*.4,hex('#5cc2c0'),top+.1)}
  for(let i=0;i<6;i++)for(const sd of [-1,1]){const [x,z]=at(sd*r*.72,(i/5-.5)*r*1.05);put('sub:tree-small',x,z,0,UNIT*.75,UNIT*1.7,UNIT*.75,hex('#fff'),top)}}
}

/* bridges across the river, and the roads that join every district to MOODI */
function bridgeAt(z){let bi=0,bd=1e9;for(let i=0;i<RS.length;i++){const e=Math.abs(RS[i].z-z);if(e<bd){bd=e;bi=i}}
 const a=RS[Math.max(0,bi-2)],b=RS[Math.min(RS.length-1,bi+2)],t=bi/(RS.length-1),hw=RW(t);const ang=Math.atan2(b.z-a.z,b.x-a.x);const L=hw*2.9;
 const key='bridge'+Math.round(L);if(!GEO[key])GEO[key]=bridgeGeo(L);
 const p=RS[bi];put(key,p.x,p.z,-ang+Math.PI/2,1,1,1,hex('#fff'),-2);
 const nx=-Math.sin(ang),nz=Math.cos(ang);return [[p.x-Math.cos(ang+Math.PI/2)*L/2,p.z-Math.sin(ang+Math.PI/2)*L/2],[p.x+Math.cos(ang+Math.PI/2)*L/2,p.z+Math.sin(ang+Math.PI/2)*L/2]]}
for(const [id,z] of [['roots',650],['clock',200],['library',-150]]){const [e1,e2]=bridgeAt(z),d=D[id];
 const far=Math.hypot(e1[0]-d.x,e1[1]-d.z)>Math.hypot(e2[0]-d.x,e2[1]-d.z)?[e1,e2]:[e2,e1];
 road(far[0][0],far[0][1],far[0][0]-120,far[0][1]-(far[0][1]-C0.z)*.25,12);road(far[1][0],far[1][1],d.x,d.z,12)}
road(D.clock.x,D.clock.z,D.library.x,D.library.z,11);road(D.library.x,D.library.z,D.temple.x,D.temple.z,11);road(D.clock.x,D.clock.z,D.roots.x,D.roots.z,11);
road(D.forge.x+D.forge.r,D.forge.z,-250,200,12);road(D.hearth.x+D.hearth.r*.8,D.hearth.z,D.forge.x,D.forge.z+D.forge.r,11);road(D.atelier.x,D.atelier.z-D.atelier.r,0,300,12);

/* the urban fabric that stitches the districts into one city: low houses, back streets, gardens */
{const th=.12,ca=Math.cos(th),sa=Math.sin(th),P=44,R=(u,v)=>[u*ca-v*sa,u*sa+v*ca];
 const TF2=['#efe6da','#e6dccf','#f3ece2','#ddd3c6','#e9e0d4','#d6cdc4','#f1e9df','#e2d5c8'].map(hex);
 const busy=(x,z,m)=>{if(Math.hypot(x-C0.x,z-C0.z)<CITY_R+m)return true;for(const d of DIST)if(Math.hypot(x-d.x,z-d.z)<edgeR(d,x,z)+m)return true;return false};
 for(let u=-2300;u<2300;u+=P)for(let v=-1500;v<2400;v+=P){const [x,z]=R(u,v);if(busy(x,z,-4))continue;const f=fabric(x,z);
  const park=fbm(x*.011+40,z*.011)>.62;
  if(f>.5&&!park&&ok(x,z,14)){
   const [x1,z1]=R(u+P,v),[x2,z2]=R(u,v+P);if(f>.56){if(!busy(x1,z1,-8)&&ok(x1,z1,10))road(x,z,x1,z1,8);if(!busy(x2,z2,-8)&&ok(x2,z2,10))road(x,z,x2,z2,8)}
   const n=f>.8?4:f>.62?3:2;const corners=[[11,11],[33,11],[11,33],[33,33]];
   for(let k=0;k<4;k++){if(k>=n&&rnd()<.8)continue;const [cu,cv]=corners[k],[hx,hz]=R(u+cu+(rnd()-.5)*5,v+cv+(rnd()-.5)*5);
    if(busy(hx,hz,6)||!ok(hx,hz,12))continue;if(LOW&&rnd()<.5)continue;const s=.72+rnd()*.3+f*.15;
    put(pick(['zinc','zinc','zinc2','zinc3']),hx,hz,-th+(cv>22?Math.PI:0)+(rnd()-.5)*.2,s,s*(.85+rnd()*.4+(f>.75?.35:0)),s,pick(TF2))}
   if(rnd()<.55){const [tx,tz]=R(u+22+(rnd()-.5)*10,v+22+(rnd()-.5)*10);if(!busy(tx,tz,4)&&ok(tx,tz,8))tree(tx,tz,.95+rnd()*.3)}
  }else if(f>.25){if(rnd()<(park?.9:.5)){const [tx,tz]=R(u+rnd()*P,v+rnd()*P);if(ok(tx,tz,8)&&!busy(tx,tz,4))tree(tx,tz,1.1+rnd()*.4)}}
  else if(fbm(x*.004+3,z*.004)>.52&&!LOW){for(let k=0;k<2;k++){const [tx,tz]=R(u+rnd()*P,v+rnd()*P);if(ok(tx,tz,10)&&!busy(tx,tz,30))tree(tx,tz,1.2+rnd()*.5)}}}
}

/* ---------- the MOODI tower: stepped art deco, stone piers, glass bays, gold crown ---------- */
prog('Crowning the tower…',.8);
function towerGeo(){
 const parts=[];const stone=new T.Color('#d2c6c4'),gold=new T.Color('#e8b45a');
 const add=(g,cls,col,ox=0,oy=0,oz=0)=>{g=g.index?g.toNonIndexed():g;g.translate(ox,oy,oz);const n=g.attributes.position.count;
  const C=new Float32Array(n*3),K=new Float32Array(n);for(let i=0;i<n;i++){C[i*3]=col.r;C[i*3+1]=col.g;C[i*3+2]=col.b;K[i]=cls}
  g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('cls',new T.BufferAttribute(K,1));parts.push(g)};
 const octa=(w,h,ch)=>{const s=new T.Shape(),a=w/2,c=ch;s.moveTo(-a+c,-a);s.lineTo(a-c,-a);s.lineTo(a,-a+c);s.lineTo(a,a-c);s.lineTo(a-c,a);s.lineTo(-a+c,a);s.lineTo(-a,a-c);s.lineTo(-a,-a+c);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);return g};
 let y=0;
 // plinth
 add(new T.BoxGeometry(96,30,96),0,stone,0,15,0);y=30;
 add(new T.BoxGeometry(100,3,100),2,stone,0,y+1.5,0);y+=3;
 const tiers=[[74,104],[62,80],[52,62],[42,46],[33,32]];
 for(const [w,h] of tiers){
  add(octa(w-2,h,w*.16),3,new T.Color('#ffffff'),0,y,0);// glass core
  // stone piers: vertical ribs that make the art deco rhythm
  const nP=Math.max(3,Math.round(w/9));
  for(let f=0;f<4;f++)for(let k=0;k<nP;k++){const t=(k+.5)/nP-.5;const px=t*(w-w*.32),pz=(w-2)/2;
   const g=new T.BoxGeometry(2.2,h+.5,2.6);const a=f*Math.PI/2;g.translate(px,h/2,pz);g.rotateY(a);add(g,0,stone,0,y,0)}
  // corner piers, fatter
  for(let f=0;f<4;f++){const g=new T.BoxGeometry(w*.2,h+1,3.2);g.rotateY(Math.PI/4);const r=(w/2-w*.08)*.95;g.translate(r,h/2,r);g.rotateY(f*Math.PI/2);add(g,0,stone,0,y,0)}
  y+=h;
  add(octa(w+2,2.4,w*.17),2,stone,0,y,0);y+=2.4;
 }
 // the crown: stepped gold sunburst and a spire
 const crown=[[30,13],[25,12],[20,11],[15,10],[10,9],[6,8]];
 for(const [w,h] of crown){add(octa(w,h,w*.25),7,gold,0,y,0);
  for(let f=0;f<8;f++){const g=new T.ConeGeometry(w*.12,h*1.3,4);g.translate(0,h*.65,w*.5);g.rotateY(f*Math.PI/4);add(g,7,gold,0,y,0)}
  y+=h}
 const sp=new T.ConeGeometry(2.6,56,8);sp.translate(0,28,0);add(sp,7,gold,0,y,0);y+=56;
 const g=merge(parts);g.computeVertexNormals();g.computeBoundingSphere();
 return {g,height:y};
}
function merge(list){let n=0;for(const g of list)n+=g.attributes.position.count;const out=new T.BufferGeometry();out.setAttribute('win',new T.BufferAttribute(new Float32Array(n).fill(-1),1));
 for(const [k,s] of [['position',3],['normal',3],['color',3],['cls',1]]){const a=new Float32Array(n*s);let o=0;for(const g of list){a.set(g.attributes[k].array,o);o+=g.attributes[k].array.length}out.setAttribute(k,new T.BufferAttribute(a,s))}return out}
const TW=towerGeo();GEO['tower']=TW.g;
/* the tower's own gold: class 5 is "shop glow" in the bank; for the crown we want lit metal, so it gets its own flag below */
BATCH['tower']=[{x:C0.x,z:C0.z,rot:Math.PI/4*0,sx:1,sy:1,sz:1,tint:hex('#6f7fa6'),seed:.08,y:H(C0.x,C0.z)}];

/* ships in the bay and on the river */
const SHIPS=['wat:ship-cargo-a','wat:ship-cargo-b','wat:ship-cargo-c','wat:ship-ocean-liner-small'];
for(const [x,z,r] of [[-1000,-380,.4],[-700,-700,1.9],[-200,-1500,.9],[800,-1700,-.6],[-1500,-1300,1.2]]){
 const m=pick(SHIPS);if(!BANK.man[m])continue;{const f=fp(m),L=110/Math.max(f[0],f[2]);put(m,x,z,r,L,L,L,hex('#f0e2d0'),0)}}

const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(roadP,3));rg.setIndex(roadI);rg.computeVertexNormals();
const roadMat=new T.MeshStandardMaterial({color:hex('#5d4b55'),roughness:.8,envMapIntensity:.7,polygonOffset:true,polygonOffsetFactor:-2});
roadMat.onBeforeCompile=sh=>haze(sh,false);
const roads=new T.Mesh(rg,roadMat);roads.receiveShadow=true;scene.add(roads);
/* ---------- turn the batches into instanced meshes ---------- */
const meshes=[];let tris=0;
const M4=new T.Matrix4(),Qt=new T.Quaternion(),Sv=new V3(),Pv=new V3(),Yax=new V3(0,1,0);
/* city cut into 420 m tiles: one instanced mesh per model per tile, so the GPU skips every tile off screen */
const TILE=420;
for(const [name,all] of Object.entries(BATCH)){
 const g0=geo(name),cells=new Map();
 all.forEach((b,i)=>{const k=Math.floor(b.x/TILE)+','+Math.floor(b.z/TILE);(cells.get(k)||cells.set(k,[]).get(k)).push(i)});
 for(const idx of cells.values()){
  const g=g0.clone(),n=idx.length,tint=new Float32Array(n*3),sd=new Float32Array(n),ne=new Float32Array(n);
  const im=new T.InstancedMesh(g,BMAT,n);
  idx.forEach((oi,i)=>{const b=all[oi];Qt.setFromAxisAngle(Yax,b.rot);Sv.set(b.sx,b.sy,b.sz);Pv.set(b.x,b.y,b.z);M4.compose(Pv,Qt,Sv);im.setMatrixAt(i,M4);
   tint[i*3]=b.tint.r;tint[i*3+1]=b.tint.g;tint[i*3+2]=b.tint.b;sd[i]=b.seed;ne[i]=NEON.get(oi+'|'+name)||0});
  g.setAttribute('aTint',new T.InstancedBufferAttribute(tint,3));g.setAttribute('aSeed',new T.InstancedBufferAttribute(sd,1));g.setAttribute('aNeon',new T.InstancedBufferAttribute(ne,1));
  if(!g0.boundingSphere)g0.computeBoundingSphere();let sc=0;for(const oi of idx){const b=all[oi];sc=Math.max(sc,b.sx,b.sy,b.sz)}im.userData.item=g0.boundingSphere.radius*sc;
  im.castShadow=true;im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);meshes.push(im);
  tris+=(g.index?g.index.count:g.attributes.position.count)/3*n}
}
/* gold crown glows from within at dusk */
UF.uCrown={value:new T.Color(1,.7,.3)};

/* ---------- post: bloom, filmic tone, a restrained ink line ---------- */
let composer=null,inkFx=null,smaa=null;
const INK=`
uniform vec3 uInk;uniform float uPx;
float lz(vec2 p){return 1./max(-getViewZ(readDepth(p)),1.);}
void mainImage(const in vec4 inputColor,const in vec2 uv,const in float depth,out vec4 outputColor){
 vec3 c=inputColor.rgb;float z=-getViewZ(depth);
 vec2 o=texelSize*uPx;float w0=1./max(z,1.);
 float wl=lz(uv-vec2(o.x,0.)),wr=lz(uv+vec2(o.x,0.)),wd=lz(uv-vec2(0.,o.y)),wu=lz(uv+vec2(0.,o.y));
 float e=(abs(wl+wr-2.*w0)+abs(wu+wd-2.*w0))/w0;
 float sil=max(max(abs(wl-w0),abs(wr-w0)),max(abs(wu-w0),abs(wd-w0)))/w0;
 float edge=clamp(smoothstep(.06,.16,e)*.6+smoothstep(.18,.45,sil),0.,1.);
 edge*=1.-smoothstep(900.,4200.,z);
 c=mix(c,c*uInk,edge*.55);
 vec2 px=uv*resolution;c*=1.+(fract(sin(dot(floor(px),vec2(12.9898,78.233)))*43758.5453)-.5)*.035;
 outputColor=vec4(c,inputColor.a);
}`;
if(PP){
 composer=new PP.EffectComposer(renderer,{frameBufferType:T.HalfFloatType});
 composer.addPass(new PP.RenderPass(scene,camera));
 inkFx=new PP.Effect('Ink',INK,{attributes:PP.EffectAttribute.DEPTH,uniforms:new Map([['uInk',new T.Uniform(new T.Color(.35,.2,.28))],['uPx',new T.Uniform(1)]])});
 const bloom=new PP.BloomEffect({intensity:.75,luminanceThreshold:.9,luminanceSmoothing:.2,mipmapBlur:true,radius:.75});
 const tone=new PP.ToneMappingEffect({mode:PP.ToneMappingMode.ACES_FILMIC});
 const hs=new PP.HueSaturationEffect({saturation:.08});const bc=new PP.BrightnessContrastEffect({contrast:.12,brightness:-.02});
 const vig=new PP.VignetteEffect({offset:.28,darkness:.42});
 const look=new PP.EffectPass(camera,inkFx,bloom,tone,bc,hs,vig);composer.addPass(look);
 if(!LOW&&DPR<1.5){smaa=new PP.EffectPass(camera,new PP.SMAAEffect());composer.addPass(smaa)}else look.renderToScreen=true;
}
renderer.toneMappingExposure=1;

/* ---------- camera ---------- */
const VIEWS=[
 {tx:40,ty:170,tz:-300,yaw:1.8,pitch:.2,dist:1550},
 {tx:0,ty:200,tz:-150,yaw:1.55,pitch:.1,dist:640},
 {tx:C0.x+Math.cos(.62)*230,ty:46,tz:C0.z+Math.sin(.62)*230,yaw:.62,pitch:.05,dist:230},
 {tx:-60,ty:120,tz:-200,yaw:3.6,pitch:.1,dist:1300},
 {tx:60,ty:60,tz:160,yaw:1.72,pitch:.42,dist:2650}];
/* one camera per arrondissement: backlit, looking toward the sun */
const DYAW={forge:2.0,hearth:1.95,atelier:1.75,roots:1.45,clock:1.2,library:1.0,temple:.75};
for(const d of DIST)VIEWS.push({tx:d.x,ty:H(d.x,d.z)+(d.id==='temple'?40:20),tz:d.z,yaw:DYAW[d.id],pitch:.32,dist:d.r*2.4+180});
const cam={...VIEWS[0]},goal={...VIEWS[0]};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const vel={yaw:0,pitch:0,px:0,py:0};let fly=null;
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
function applyCam(){const cp=Math.cos(cam.pitch),D=cam.dist*(camera.aspect<1?Math.min(1.8,1/camera.aspect*.85):1);camera.position.set(cam.tx+Math.cos(cam.yaw)*cp*D,cam.ty+Math.sin(cam.pitch)*D,cam.tz+Math.sin(cam.yaw)*cp*D);
 const gh=H(camera.position.x,camera.position.z)+6;if(camera.position.y<gh)camera.position.y=gh;camera.lookAt(cam.tx,cam.ty,cam.tz)}
/* camera flights: eased, with a gentle climb on long trips so you see where you are going */
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function flyTo(v){const from={...goal},to={...goal,...v};to.yaw=from.yaw+wrapA(to.yaw-from.yaw);
 const travel=Math.hypot(to.tx-from.tx,to.tz-from.tz);
 if(RM){Object.assign(goal,to);Object.assign(cam,to);fly=null;return}
 fly={from,to,t:0,dur:clamp(.9+travel/1500,1,2.4),bump:Math.min(travel*.4,900)};vel.yaw=vel.pitch=vel.px=vel.py=0}
function stepFly(dt){if(!fly)return;fly.t=Math.min(1,fly.t+dt/fly.dur);const e=ease(fly.t);
 for(const k of ['tx','ty','tz','yaw','pitch','dist'])goal[k]=fly.from[k]+(fly.to[k]-fly.from[k])*e;
 goal.dist+=fly.bump*Math.sin(Math.PI*e);if(fly.t>=1)fly=null}
function pan(dx,dy){const k=goal.dist*.0014*(camera.aspect<1?1.5:1),sy=Math.sin(goal.yaw),cy=Math.cos(goal.yaw);// grab the ground: right=(sin,0,-cos), forward=(-cos,0,-sin)
 goal.tx+=-dx*sy*k-dy*cy*k;goal.tz+=dx*cy*k-dy*sy*k;
 const r=Math.hypot(goal.tx-C0.x,goal.tz-C0.z);if(r>2200){goal.tx=C0.x+(goal.tx-C0.x)*2200/r;goal.tz=C0.z+(goal.tz-C0.z)*2200/r}}
const RC=new T.Raycaster(),NDC=new T.Vector2(),GP=new T.Plane(new V3(0,1,0),-8),GV=new V3();
function groundAt(x,y){NDC.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);RC.setFromCamera(NDC,camera);return RC.ray.intersectPlane(GP,GV)?GV.clone():null}
/* input — mouse: drag turns, right-drag moves, wheel zooms toward the cursor.
   touch: one finger moves, pinch zooms, two fingers twist to turn and slide up/down to tilt. */
const ptr=new Map();let drag=null,moved=0,lastMove=0;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptr.size===1){drag={b:e.button,shift:e.shiftKey,touch:e.pointerType!=='mouse'};moved=0}else moved=99;
 fly=null;vel.yaw=vel.pitch=vel.px=vel.py=0});
function endPtr(e,tap){const had=ptr.has(e.pointerId);ptr.delete(e.pointerId);if(ptr.size)return;
 if(had&&tap&&moved<7&&drag)onTap(e.clientX,e.clientY);
 if(performance.now()-lastMove>90)vel.yaw=vel.pitch=vel.px=vel.py=0;drag=null}
cv.addEventListener('pointerup',e=>endPtr(e,true));
cv.addEventListener('pointercancel',e=>endPtr(e,false));
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p||!drag)return;
 const now=performance.now(),mdt=Math.max(8,now-(lastMove||now-16))/1000;lastMove=now;
 if(ptr.size===2){const [a,b]=[...ptr.values()];const d0=Math.hypot(a.x-b.x,a.y-b.y),a0=Math.atan2(b.y-a.y,b.x-a.x),m0=(a.y+b.y)/2;
  p.x=e.clientX;p.y=e.clientY;const [c,d]=[...ptr.values()];const d1=Math.hypot(c.x-d.x,c.y-d.y),a1=Math.atan2(d.y-c.y,d.x-c.x),m1=(c.y+d.y)/2;
  goal.dist=clamp(goal.dist*d0/Math.max(d1,1),90,3200);goal.yaw-=wrapA(a1-a0);goal.pitch=clamp(goal.pitch+(m1-m0)*.004,.02,1.3);moved=99;return}
 const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(moved<7)return;
 if(drag.touch||drag.b===2||drag.b===1||drag.shift){pan(dx,dy);vel.px+=(dx/mdt-vel.px)*.5;vel.py+=(dy/mdt-vel.py)*.5}
 else{goal.yaw+=dx*.005;goal.pitch=clamp(goal.pitch+dy*.004,.02,1.3);vel.yaw+=(dx*.005/mdt-vel.yaw)*.5;vel.pitch+=(dy*.004/mdt-vel.pitch)*.5}});
cv.addEventListener('wheel',e=>{e.preventDefault();fly=null;const f=Math.exp(clamp(e.deltaY,-120,120)*.0014),d0=goal.dist;
 goal.dist=clamp(goal.dist*f,90,3200);const r=goal.dist/d0;
 if(r<1){const g=groundAt(e.clientX,e.clientY);if(g){goal.tx+=(g.x-goal.tx)*(1-r);goal.tz+=(g.z-goal.tz)*(1-r)}}},{passive:false});
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#panel'))return;const k=e.key.toLowerCase(),s=40;if(k==='w')pan(0,s);if(k==='s')pan(0,-s);if(k==='a')pan(s,0);if(k==='d')pan(-s,0)});
function inertia(dt){if(drag||fly)return;const f=Math.exp(-dt*4.5);
 if(Math.abs(vel.px)+Math.abs(vel.py)>4){pan(vel.px*dt,vel.py*dt);vel.px*=f;vel.py*=f}else vel.px=vel.py=0;
 if(Math.abs(vel.yaw)+Math.abs(vel.pitch)>.01){goal.yaw+=vel.yaw*dt;goal.pitch=clamp(goal.pitch+vel.pitch*dt,.02,1.3);vel.yaw*=f;vel.pitch*=f}else vel.yaw=vel.pitch=0}

/* ---------- places: every room of the brain gets a spot, a light beam and a label ---------- */
const BR=window.BRAIN,META=BR.META,byId={};BR.N.forEach(n=>byId[n.id]=n);
const kidsOf=id=>BR.N.filter(n=>n.p===id);
const hsh=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967295};
const PL={},downRC=new T.Raycaster();
function roofY(x,z){downRC.set(new V3(x,900,z),new V3(0,-1,0));const hit=downRC.intersectObjects(meshes,false)[0];return hit?hit.point.y:H(x,z)}
PL.core={x:C0.x,z:C0.z,y:roofY(C0.x,C0.z)};
for(const d of DIST){PL[d.id]={x:d.x,z:d.z,y:H(d.x,d.z)+(d.id==='temple'?95:30)};
 const rooms=kidsOf(d.id),n=rooms.length,a0=hsh(d.id)*6.28;
 rooms.forEach((r,i)=>{let a=a0+i*2.39996,rr=d.r*(.28+.42*Math.sqrt((i+.5)/n)),x,z,t=0;
  do{x=d.x+Math.cos(a)*rr;z=d.z+Math.sin(a)*rr;a+=.45;t++}while(t<14&&!ok(x,z,10));
  PL[r.id]={x,z,y:roofY(x,z)};
  kidsOf(r.id).forEach((k,j,arr)=>{const b=j/arr.length*6.28+a0,kx=x+Math.cos(b)*62,kz=z+Math.sin(b)*62;PL[k.id]={x:kx,z:kz,y:roofY(kx,kz)}})})}
const colOf=id=>(META[byId[id]?byId[id].d:'core']||META.core).c;
/* light beams over each room: thin, additive, fading upward */
const beamIds=BR.N.filter(n=>n.p&&n.p!=='core'&&PL[n.id]).map(n=>n.id);
{const bg=new T.CylinderGeometry(1.4,1.4,1,8,1,true);bg.translate(0,.5,0);
 const bm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 aCol;varying vec3 vC;varying float vY;void main(){vC=aCol;vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vC;varying float vY;void main(){float a=(1.-vY)*(1.-vY)*.85;gl_FragColor=vec4(vC*a,1.);}`});
 const im=new T.InstancedMesh(bg,bm,beamIds.length),cols=new Float32Array(beamIds.length*3);
 beamIds.forEach((id,i)=>{const p=PL[id],sub=!META[byId[id].p];M4.compose(new V3(p.x,p.y,p.z),Qt.identity(),new V3(sub?1:1.3,sub?55:85,sub?1:1.3));im.setMatrixAt(i,M4);
  const c=hex(colOf(id));cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b});
 bg.setAttribute('aCol',new T.InstancedBufferAttribute(cols,3));im.computeBoundingSphere();im.renderOrder=5;scene.add(im)}

/* labels */
const LBL=[],labelsEl=$('labels');
for(const n of BR.N){const p=PL[n.id];if(!p)continue;const kind=n.id==='core'?'core':META[n.id]?'dist':META[n.p]?'room':'sub';
 const el=document.createElement('button');el.className='lbl '+kind;el.style.setProperty('--c',colOf(n.id));
 el.innerHTML=kind==='dist'||kind==='core'?`<b>${n.t}</b><small>${n.s}</small>`:`<i></i>${n.t}`;
 el.addEventListener('click',e=>{e.stopPropagation();openPlace(n.id)});labelsEl.appendChild(el);
 LBL.push({n,el,kind,p:new V3(p.x,p.y+(kind==='dist'?40:kind==='core'?60:kind==='room'?40:30),p.z),on:false,w:0,h:0,pr:kind==='core'?0:kind==='dist'?1:kind==='room'?2:3})}
const PV=new V3();let focusD=null;
function placeLabels(){const W=innerWidth,Hh=innerHeight,cand=[];
 for(const L of LBL){PV.copy(L.p).project(camera);
  const near=Math.hypot(L.p.x-cam.tx,L.p.z-cam.tz);
  let show=PV.z<1&&Math.abs(PV.x)<1.08&&Math.abs(PV.y)<1.08;
  if(show&&L.kind==='room')show=focusD===L.n.d||(cam.dist<1100&&near<cam.dist*.8)||openId===L.n.id;
  if(show&&L.kind==='sub')show=openId===L.n.id||openId===L.n.p||(byId[openId]&&byId[openId].p===L.n.p)||(cam.dist<420&&near<300);
  if(show){L.sx=(PV.x*.5+.5)*W;L.sy=(-PV.y*.5+.5)*Hh;L.cd=camera.position.distanceTo(L.p);cand.push(L)}else if(L.on){L.on=false;L.el.classList.remove('on')}}
 /* no pile-ups: the open place and the districts first, then the nearest rooms; a label that would cover another waits */
 cand.sort((a,b)=>((b.n.id===openId)-(a.n.id===openId))||(a.pr-b.pr)||(a.cd-b.cd));const placed=[];
 const edge=openId?W-panelW()-24:W+999;
 for(const L of cand){if(!L.w){L.w=L.el.offsetWidth||80;L.h=L.el.offsetHeight||24}
  if(L.sx+L.w/2>edge){if(L.on){L.on=false;L.el.classList.remove('on')}continue}
  const r={l:L.sx-L.w/2-3,r:L.sx+L.w/2+3,t:L.sy-L.h-3,b:L.sy+3};
  const hit=placed.some(q=>r.l<q.r&&r.r>q.l&&r.t<q.b&&r.b>q.t);
  if(hit){if(L.on){L.on=false;L.el.classList.remove('on')}continue}
  placed.push(r);if(!L.on){L.on=true;L.el.classList.add('on')}
  L.el.style.transform=`translate(${L.sx}px,${L.sy}px) translate(-50%,-100%)`;L.el.style.zIndex=String(10000-Math.round(L.cd))}}

/* the glass panel on the right: the place slides to the left, the details sit beside it */
const panel=$('panel'),pc=$('pc');let openId=null,shift=0,shiftGoal=0;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let PW=0;function panelW(){return PW||(PW=panel.getBoundingClientRect().width)}
addEventListener('resize',()=>{PW=0});
function chip(id){const n=byId[id];return n?`<button class="chip" data-id="${n.id}" style="--c:${colOf(n.id)}"><i></i>${esc(n.t)}</button>`:''}
function openPlace(id){const n=byId[id];if(!n)return;openId=id;focusD=n.d==='core'?null:n.d;const m=META[n.d]||META.core;
 const par=n.p&&byId[n.p];const kids=kidsOf(id);const links=BR.SYN.filter(l=>l.includes(id)).map(l=>l[0]===id?l[1]:l[0]);
 pc.innerHTML=(par?`<button class="crumb" data-id="${par.id}">‹ ${esc(par.t)}</button>`:'')+
  `<p class="kind" style="--c:${m.c}"><i></i>${esc(m.n)} · ${esc(m.sub)}</p><h2>${esc(n.t)}</h2><p class="sub">${esc(n.s)}</p>`+
  `<ul class="facts">${n.f.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`+
  (kids.length?`<h3>${id==='core'?'Districts':'Inside'}</h3><div class="chips">${kids.map(k=>chip(k.id)).join('')}</div>`:'')+
  (links.length?`<h3>Linked to</h3><div class="chips">${links.map(chip).join('')}</div>`:'');
 pc.scrollTop=0;panel.classList.add('open');panel.setAttribute('aria-hidden','false');document.body.classList.add('panel-open');
 requestAnimationFrame(()=>{shiftGoal=panelW()/2+8});
 const p=PL[id];const isD=!!META[id]&&id!=='core';const d=isD?DIST.find(x=>x.id===id):null;
 if(id==='core')flyTo({tx:C0.x,ty:230,tz:C0.z,dist:1000,pitch:.16});
 else if(isD)flyTo({tx:d.x,ty:H(d.x,d.z)+(id==='temple'?60:25),tz:d.z,dist:d.r*2.2+200,pitch:.36});
 else flyTo({tx:p.x,ty:p.y+10,tz:p.z,dist:META[n.p]?330:240,pitch:.4});
 for(const b of document.querySelectorAll('#bar button'))b.classList.toggle('cur',b.dataset.go===(isD||id==='core'?id:n.d))}
function closePanel(){openId=null;focusD=null;panel.classList.remove('open');panel.setAttribute('aria-hidden','true');document.body.classList.remove('panel-open');shiftGoal=0;
 for(const b of document.querySelectorAll('#bar button'))b.classList.remove('cur')}
pc.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)openPlace(b.dataset.id)});
$('px').addEventListener('click',closePanel);
addEventListener('keydown',e=>{if(e.key==='Escape'&&openId)closePanel()});
document.querySelectorAll('#bar button').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.go;if(g==='overview'){closePanel();flyTo(VIEWS[0])}else openPlace(g)}));
function onTap(x,y){let best=null,bd=40;for(const L of LBL){if(!L.on)continue;const r=L.el.getBoundingClientRect();const d=Math.hypot(r.left+r.width/2-x,r.bottom-y);if(d<bd){bd=d;best=L}}
 if(best)return openPlace(best.n.id);const g=groundAt(x,y);if(!g)return;
 for(const d of DIST)if(Math.hypot(g.x-d.x,g.z-d.z)<edgeR(d,g.x,g.z))return openPlace(d.id);
 if(Math.hypot(g.x-C0.x,g.z-C0.z)<CITY_R)openPlace('core')}
function stepShift(dt){const ns=shift+(shiftGoal-shift)*(RM?1:1-Math.exp(-dt*7));if(Math.abs(ns-shift)<.05&&Math.abs(ns-shiftGoal)<.5&&shift===shiftGoal)return;
 shift=Math.abs(ns-shiftGoal)<.3?shiftGoal:ns;if(Math.abs(shift)<.3&&shiftGoal===0){shift=0;camera.clearViewOffset()}else camera.setViewOffset(innerWidth,innerHeight,shift,0,innerWidth,innerHeight)}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;if(shift)camera.setViewOffset(w,h,shift,0,w,h);camera.updateProjectionMatrix();
 if(composer)composer.setSize(w,h);if(inkFx)inkFx.uniforms.get('uPx').value=Math.max(1,DPR*.8)}
addEventListener('resize',resize);resize();

renderer.shadowMap.needsUpdate=true;
prog('Ready',1);setTimeout(()=>$('load').style.opacity=0,100);setTimeout(()=>$('load').remove(),1000);
const clock=new T.Clock();let frames=0;
window.__v4={tris,meshes:meshes.length,instances:Object.values(BATCH).reduce((a,b)=>a+b.length,0),frames:()=>frames,cam,goal,VIEWS,flying:()=>!!fly||Math.abs(shift-shiftGoal)>1,open:id=>openPlace(id),close:()=>closePanel(),set:v=>{fly=null;Object.assign(cam,v);Object.assign(goal,v)},bench:(n,mode)=>{applyCam();cull();const C0c=composer;if(mode==='raw')composer=null;const gl=renderer.getContext(),px=new Uint8Array(4);renderer.info.autoReset=false;const t0=performance.now();for(let i=0;i<n;i++){renderer.info.reset();if(composer)composer.render(.016);else renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}renderer.info.autoReset=true;composer=C0c;return {ms:Math.round((performance.now()-t0)/n),calls:renderer.info.render.calls,tri:renderer.info.render.triangles}},big:()=>scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh).map(o=>[o.name||o.material.type,Math.round((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3)]),brk:()=>Object.entries(BATCH).map(([k,v])=>{const g=geo(k);return [k,v.length,Math.round(v.length*(g.index?g.index.count:g.attributes.position.count)/3000)]}).sort((a,b)=>b[2]-a[2])};
/* keep it fluid: resolution follows the device's real speed; small far objects are skipped */
const FIXED=location.search.includes('fixed'),DPRMAX=DPR,DPRMIN=LOW?.6:.75,SMALL=meshes.filter(m=>m.userData.item<30);let ft=16,ftN=0,lastRes=0;
function setDPR(v){DPR=v;renderer.setPixelRatio(v);resize()}
const CV=new V3();
function cull(){const f=innerHeight*DPR/(2*Math.tan(camera.fov*Math.PI/360));
 for(const m of SMALL){const bs=m.boundingSphere;CV.copy(bs.center);const d=Math.max(1,camera.position.distanceTo(CV)-bs.radius);m.visible=m.userData.item/d*f>2.2}}
function loop(){
 const raw=clock.getDelta(),dt=Math.min(raw,.05);
 ft+=(raw*1000-ft)*.08;ftN++;
 if(!FIXED&&ftN>40&&performance.now()-lastRes>1200){
  if(ft>22&&DPR>DPRMIN){setDPR(Math.max(DPRMIN,DPR*.85));lastRes=performance.now();ftN=0}
  else if(ft<14&&DPR<DPRMAX){setDPR(Math.min(DPRMAX,DPR*1.08));lastRes=performance.now();ftN=0}}
 if(frames%5===0)cull();U.uTime.value+=dt;
 stepFly(dt);inertia(dt);
 const k=1-Math.exp(-dt*(fly?16:9));for(const key of ['tx','ty','tz','yaw','pitch','dist'])cam[key]+=(goal[key]-cam[key])*k;
 applyCam();stepShift(dt);placeLabels();
 if(composer)composer.render(dt);else renderer.render(scene,camera);
 frames++;requestAnimationFrame(loop);
}
loop();
})().catch(e=>{console.error(e);const l=document.getElementById('lt');if(l)l.textContent='The city could not load: '+e.message});
