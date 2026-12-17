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
function houseGeo(roof,W=10,D=12,Hh=9){const P=[[box(W,Hh,D,0,Hh/2,0),1],[prism(W+1.4,W*.48,D+1,0,Hh,0),0,roof],[box(1.1,3,1.1,W*.22,Hh+W*.32,D*.2),0,'#7d5548']];
 const fl=Math.max(1,Math.round(Hh/3.6)-0);
 for(let f=0;f<fl;f++){const y=2.4+f*3.4;if(y>Hh-1.2)break;
  for(const sd of [-1,1]){for(let k=0;k<2;k++)P.push([box(.3,1.7,1.3,sd*(W/2+.05),y,(k-.5)*D*.45),3,GLASS,rnd()]);P.push([box(1.3,1.7,.3,0,y,sd*(D/2+.05)),3,GLASS,rnd()])}}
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
Object.assign(GEO,{house:houseGeo('#b8553b'),house2:houseGeo('#9c4533',9,10,12),house3:houseGeo('#c4673f',12,9,7),towerhouse:towerHouseGeo(),
 crane:craneGeo(),greenhouse:greenhouseGeo(),clocktower:clockTowerGeo(),library:libraryGeo(),stoa:stoaGeo(),
 block:unitGeo('block'),disc:unitGeo('disc'),pool:unitGeo('pool')});
const D=Object.fromEntries(DIST.map(d=>[d.id,d]));
const inD=(d,x,z,m=0)=>Math.hypot(x-d.x,z-d.z)<d.r-m;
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
    const m=pick(HS),s=fitS(m,17+rnd()*4);put(m,hx,hz,(sd>0?Math.PI:0)-a,s,s,s,pick(TH));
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
{const d=D.temple,face=-.75,y0=H(d.x,d.z),TY=k=>y0+11*(k+1),sx=Math.cos(face),sz=-Math.sin(face),fx=Math.sin(face),fz=Math.cos(face);
 const at=(lx,lz)=>[d.x+sx*lx+fx*lz,d.z+sz*lx+fz*lz];
 for(let k=0;k<5;k++){const r=d.r*Math.pow(.81,k),base=k?TY(k-1):y0-8,top=TY(k);
  put('block',d.x,d.z,face,r*1.5,top-base,r*1.25,hex(k%2?'#f3ece2':'#e8dfd2'),base);
  const n=k<2?3:k<4?2:1;for(let i=0;i<n;i++){const [x,z]=at((i-(n-1)/2)*r*.46,r*.625-9);put('stoa',x,z,face,1,1,1,hex('#f6f0e6'),top)}
  if(k<4)for(const sd of [-1,1]){const [x,z]=at(sd*r*.68,0);put('pool',x,z,face,r*.1,.6,r*.5,hex('#5cc2c0'),top+.1)}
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

/* countryside between the districts: groves on the slopes, never on streets */
for(let x=-2400;x<2400;x+=34)for(let z=-1400;z<2400;z+=34){const px=x+(rnd()-.5)*24,pz=z+(rnd()-.5)*24;
 if(Math.hypot(px-C0.x,pz-C0.z)<CITY_R+60)continue;let near=false;for(const d of DIST)if(Math.hypot(px-d.x,pz-d.z)<d.r+25){near=true;break}if(near)continue;
 if(fbm(px*.004+3,pz*.004)<.5||!ok(px,pz,10))continue;if(LOW&&rnd()<.4)continue;tree(px,pz,1.2+rnd()*.5)}
