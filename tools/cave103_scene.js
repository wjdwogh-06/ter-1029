'use strict';
/* ===== 103차(규칙) 동굴 테마 시안 — 동굴 안 모습 =====
   게임에는 안 넣어요. tools/cave103_shots.py가 헤드리스 게임에 cave103_layout.js 다음으로 붙여서,
   지금 동굴(mine74·cave90)의 땅 만들기에 새 배치(CV103)를 넣고 시안 소품을 놓은 뒤 게임 카메라로 찍어요.
   소품: 광차 철길·광차(짐·사람)·역(나무 마루·지붕·자판기)·갱목 틀·등·버섯·수정·광석·비계·권양탑·호수 잔교·카약·석순. */
{const K=M74,N=Math.round(CV103.R/CV103.c);K.halls=CV103.halls;K.tun=CV103.tun;K.lakes=CV103.lakes;K.c=CV103.c;K.I0=-N;K.I1=N;K.J0=-N;K.J1=N;K.nI=K.nJ=2*N+1;K.W=null;K.thF=CV103.thF;K.thR=CV103.thR;K.HT=CV103.HT}
m74field=cv103field;
mo79Build=function(){};
const CV3={spots:{},built:0,tris:0};
const CV3_ZL=[0xffd9a8,0xffc890,0xa8f0a0,0xc8b0ff,0x9fdcff,0xffe0b8,0xff9a80,0xc0d0ff,0xa8d0ff,0xffe0a8];
function caveRoom103(){
 if(INT.gr.cave)return;const t0=performance.now();m74sample();M74.solids.clear();M74.lights.length=0;M74.LG=null;M74.rails.length=0;M74.shaft=null;for(const k in M74.anim)M74.anim[k].length=0;
 const C=INT.gr.cave=new THREE.Group();C.position.set(MINE.ox,0,MINE.oz);C.visible=false;INT.g.add(C);
 const chunks=new Map(),glowCh=new Map(),add=(map,g,x,z)=>{const k=Math.floor(x/32)+','+Math.floor(z/32);if(!map.has(k))map.set(k,[]);map.get(k).push(g)};
 const P=(geo,col,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>add(chunks,pt(geo,col,[x,y,z],[rx,ry,rz],[sx,sy,sz]),x,z);
 const RB=(w,h,d,col,x,y,z,rx=0,ry=0,rz=0,cr=.05,bv=.03)=>add(chunks,pt(lkRb(w,h,d,cr,bv),col,[x,y,z],[rx,ry,rz]),x,z);
 const PG=(k,x,y,z,ry=0,s=1)=>{if(GEO[k])add(chunks,pt(GEO[k],null,[x,y,z],[0,ry,0],[s,s,s]),x,z)};
 const G=(geo,col,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>add(glowCh,pt(geo,col,[x,y,z],[rx,ry,rz],[sx,sy,sz]),x,z);
 const PARTS=(parts,x,z,ry=0,y=0,s=1)=>{const g=mg(parts);g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).scale(new THREE.Vector3(s,s,s)).setPosition(x,y,z));add(chunks,g,x,z)};
 const halo=(col,s,op,x,y,z)=>{const h=glow(col,s,op);h.position.set(x,y,z);C.add(h);return h};
 const solid=m74solid,open=(x,z,r)=>mineOpen(x,z,r),railNear=(x,z,d)=>M74.rails.some(s=>m74seg(x,z,s[0],s[1])<d),free=(x,z,r,rail=2.2)=>open(x,z,r)&&!railNear(x,z,rail+r);
 const wallDist=(x,z,dx,dz,max=30)=>{for(let d=0;d<max;d+=.4)if(!mineFloorAt(x+dx*d,z+dz*d))return d;return max};
 const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s),unit=new THREE.BoxGeometry(1,1,1),lump=new THREE.IcosahedronGeometry(1,0);
 const W0=0xd18a50,W1=0xc47d45,W2=0xdb9659,WD=0x9a5a30,WD2=0x7d4824,END=0xdcb98e,DK=0x3a3f4f,DK2=0x2c3346,CR=0xeee3cc,RED=0xdb5a4c,YEL=0xf2c94c,TEAL=0x3aa6b0,TEAL2=0x2f8f99,CONC=0xd6d0cc,ST=[0x8e8e96,0x83838c,0x9a9aa2,0x8a8a93];
 const ORE=[0xf2c230,0xd7743f,0x4fb39a,0xb6c2cf,0x3a3a44,0xb0603e],CRY=[0x8fe8ee,0xc6adff,0xffadd6];
 const boulder=(r,x,z,s=0,sy=.72,c)=>add(chunks,lkBoulder(r,c===undefined?ST[Math.abs(s|0)%4]:c,s,[x,0,z],sy),x,z);
 const rockPile=(x,z,r,n,sk,sy=.72,c)=>{for(let k=0;k<n;k++){const a=hash(k,sk,3)*6.28,q=k?r*(.45+hash(k,sk,5)*.5):0;boulder(r*(k?.38+hash(k,sk,7)*.3:.62),x+Math.cos(a)*q,z+Math.sin(a)*q,k+sk,sy,c)}};
 const inHall=(x,z,hi,m=0)=>m74hall(x,z,M74.halls[hi])>m;

 /* ===== 구역 빛: 방마다 테마 색을 은은하게 ===== */
 M74.halls.forEach(h=>m74light(h[0],h[1],5,Math.max(h[2],h[3])*1.15,CV3_ZL[h[5]],.11));

 /* ===== 광차 철길(자갈 + 나무 침목 + 짙은 레일) ===== */
 function railway(points){const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)));const len=curve.getLength(),cnt=Math.ceil(len/1.4);
  const cross=[[-1.3,.012],[-1.0,.07],[1.0,.07],[1.3,.012]],rail=[[-.09,.13],[-.09,.16],[-.035,.17],[-.035,.21],[-.065,.22],[-.065,.25],[.065,.25],[.065,.22],[.035,.21],[.035,.17],[.09,.16],[.09,.13]];
  const steel=[DK,DK,DK2,DK2,DK,0xc9c4bd,0xc9c4bd,DK,DK2,DK2,DK],bal=[0xa69a8a,0xb3a796,0xa69a8a];let prev;
  for(let k=0;k<=cnt;k++){const t=k/cnt,p=curve.getPointAt(t),v=curve.getTangentAt(t),off=(d,h)=>[p.x+d*v.z,h,p.z-d*v.x];
   const row=[cross.map(([d,h])=>off(d,h)),...[-.75,.75].map(sd=>rail.map(([d,h])=>off(sd+d,h)))];
   if(prev){const pos=[],cs=[];for(let s=0;s<row.length;s++)for(let n=1;n<row[s].length;n++){const cl=new THREE.Color(s?steel[n-1]:bal[n-1]).convertSRGBToLinear();
     for(const vx of[prev[s][n-1],row[s][n-1],row[s][n],prev[s][n-1],row[s][n],prev[s][n]]){pos.push(...vx);cs.push(cl.r,cl.g,cl.b)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));add(chunks,g,p.x,p.z)}
   prev=row;const yaw=Math.atan2(v.x,v.z)+(hash(k,4,9)-.5)*.04;P(unit,[W0,W1,W2][k%3],p.x,.1,p.z,0,yaw,0,1.95,.1,.26)}
  const pts=curve.getSpacedPoints(Math.max(2,Math.ceil(len/4)));for(let i=1;i<pts.length;i++)M74.rails.push([[pts[i-1].x,pts[i-1].z],[pts[i].x,pts[i].z]]);return curve}
 /* 짐 광차: 둥근 청록 통 + 크림 테두리 + 광석 */
 function cartParts(loaded,ore){const parts=[],wh=cyl(.3,.3,.16,14);
  for(const e of[-.7,.7])for(const sd of[-1,1])parts.push(pt(wh,DK2,[sd*.76,.45,e],[0,0,Math.PI/2]),pt(cyl(.13,.13,.18,10),CONC,[sd*.78,.45,e],[0,0,Math.PI/2]));
  parts.push(pt(lkRb(1.42,.2,2.2,.06,.03),DK,[0,.72,0]),pt(lkRb(1.62,.86,2.36,.14,.05),TEAL,[0,1.2,0]),pt(lkRb(1.74,.14,2.48,.06,.03),CR,[0,1.62,0]),pt(lkRb(1.36,.1,2.0,.04,.02),TEAL2,[0,1.66,0]));
  for(const sd of[-1,1])parts.push(pt(lkRb(.06,.56,1.9,.03,.01),CR,[sd*.82,1.18,0]));
  if(loaded)for(let n=0;n<9;n++)parts.push(pt(new THREE.IcosahedronGeometry(.26,0),n%3===0?ORE[0]:ore,[(n%3-1)*.42,1.72+hash(n,2,4)*.12,(Math.floor(n/3)-1)*.55],[.4,n,.3]));
  return parts}
 /* 사람 타는 광차(역끼리 이동): 빨간 지붕 + 나무 의자 둘 + 앞 등 */
 function pcartParts(){const parts=[],wh=cyl(.3,.3,.16,14);
  for(const e of[-.95,.95])for(const sd of[-1,1])parts.push(pt(wh,DK2,[sd*.8,.45,e],[0,0,Math.PI/2]),pt(cyl(.13,.13,.18,10),CONC,[sd*.82,.45,e],[0,0,Math.PI/2]));
  parts.push(pt(lkRb(1.5,.2,2.9,.06,.03),DK,[0,.72,0]),pt(lkRb(1.7,.62,3.0,.14,.05),TEAL,[0,1.12,0]),pt(lkRb(1.8,.13,3.1,.06,.03),CR,[0,1.46,0]),pt(lkRb(1.5,.06,2.7,.03,.02),WD,[0,1.0,0]));
  for(const z of[-.55,.75]){parts.push(pt(lkRb(1.3,.16,.5,.06,.02),W2,[0,1.42,z]),pt(lkRb(1.3,.55,.12,.05,.02),W0,[0,1.72,z-.26]))}
  for(const a of[-1,1])for(const b of[-1,1])parts.push(pt(cyl(.045,.045,1.25,8),DK,[a*.78,2.05,b*1.35]));
  parts.push(pt(lkRb(2.0,.12,3.3,.06,.03),RED,[0,2.72,0]),pt(lkRb(2.04,.06,3.34,.03,.02),CR,[0,2.64,0]));
  for(let i=0;i<5;i++)parts.push(pt(lkRb(.3,.04,3.32,.02,.01),CR,[-.8+i*.4,2.79,0]));
  parts.push(pt(lkRb(.5,.3,.1,.05,.02),YEL,[0,1.12,1.53]));
  return parts}
 function onCurve(curve,f,parts,glowFront){const p=curve.getPointAt(f),tg=curve.getTangentAt(f),yaw=Math.atan2(tg.x,tg.z);PARTS(parts,p.x,p.z,yaw,.07);
  if(glowFront){const fx=p.x+tg.x*1.6,fz=p.z+tg.z*1.6;G(new THREE.SphereGeometry(.14,12,8),0xfff0b0,fx,1.3,fz);halo(0xffe8a8,1.6,.5,fx,1.3,fz);m74light(fx,fz,1.3,6,0xffe0a0,.7)}
  solid(p.x,p.z,1.3);return{p,tg,yaw}}
 function bufferStop(curve){const p=curve.getPointAt(1),tg=curve.getTangentAt(1),yaw=Math.atan2(tg.x,tg.z),x=p.x+tg.x*.6,z=p.z+tg.z*.6;
  RB(2.1,.42,.36,RED,x,.62,z,0,yaw,0);RB(2.12,.12,.38,CR,x,.62,z,0,yaw,0);for(const sd of[-1,1])RB(.22,.8,.26,DK,x+Math.cos(yaw)*sd*.8,.4,z-Math.sin(yaw)*sd*.8,0,yaw,0);solid(x,z,1.1)}
 /* 등 */
 function lampHead(x,y,z,col=0xffe2a0,lr=10,lk=1){P(new THREE.SphereGeometry(.21,16,8,0,Math.PI*2,0,Math.PI/2),DK,x,y+.05,z,0,0,0,1,.72,1);P(new THREE.TorusGeometry(.205,.026,6,18),CR,x,y+.05,z,Math.PI/2);
  P(cyl(.025,.025,.5,6),DK,x,y+.45,z);G(new THREE.SphereGeometry(.15,14,8),col,x,y,z,0,0,0,1,.55,1);halo(col,2.2,.45,x,y-.05,z);m74light(x,z,y,lr,col,lk)}
 function lampPost(x,z,ry=0,H=2.4,col=0xffe2a0){const g=mg(lkLampParts(H));g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z));add(chunks,g,x,z);
  const bx=x+Math.sin(ry)*.49,bz=z+Math.cos(ry)*.49;G(new THREE.SphereGeometry(.15,14,8),col,bx,H+.05,bz,0,0,0,1,.55,1);halo(col,2.6,.5,bx,H,bz);m74light(bx,bz,H,12,col,1.05);solid(x,z,.26)}
 /* 갱목 틀: 둥근 나무 기둥 둘 + 둥근 들보 */
 function frame(x,z,ang,hw,lamp){const parts=[],H=3.4,c=Math.cos(ang),s=Math.sin(ang);
  for(const sd of[-1,1]){const px=sd*hw;parts.push(pt(cyl(.22,.26,H,12),sd<0?W1:W0,[px,H/2,0]),pt(cyl(.3,.32,.22,12),CONC,[px,.11,0]),pt(cyl(.25,.25,.1,12),WD,[px,H-.05,0]));solid(x+c*px,z-s*px,.3)}
  parts.push(pt(lkRb(2*hw+.8,.44,.44,.14,.04),W2,[0,H+.18,0]));for(const sd of[-1,1])parts.push(pt(cyl(.2,.2,.04,12),END,[sd*(hw+.42),H+.18,0],[0,0,Math.PI/2]));
  for(const sd of[-1,1])parts.push(pt(lkRb(.16,.9,.16,.05,.02),WD,[sd*(hw-.38),H-.32,0],[0,0,-sd*.75]));
  const g=mg(parts);g.applyMatrix4(new THREE.Matrix4().makeRotationY(ang).setPosition(x,0,z));add(chunks,g,x,z);
  if(lamp){const lx=x+c*(hw-.7),lz=z-s*(hw-.7);lampHead(lx,H-.55,lz)}}
 function timberRun(pts,step,lampEvery=2,max=6.6){let n=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  for(let u=step*.5;u<L;u+=step){const x=a[0]+dx*u,z=a[1]+dz*u,px=dz,pz=-dx;const l=wallDist(x,z,-px,-pz),r=wallDist(x,z,px,pz);if(l>max+1.2||r>max+1.2)continue;const hw=Math.min(l,r,max)-.55;if(hw<1.6)continue;
   const ox=Math.max(-1,Math.min(1,(r-l)/2));frame(x+px*ox,z+pz*ox,Math.atan2(dx,dz),hw,n++%lampEvery===0)}}}
 /* 표지판(게임 노란 판) */
 function board(x,z,ry,txt,s=.85){add(chunks,pt(plBoardGeo(2.3,.62),null,[x,0,z],[0,ry,0],[s,s,s]),x,z);const t=plSignText(txt,1.8*s/.85,.38*s/.85,72);t.position.set(x+Math.sin(ry)*.08,1.12*s/.8,z+Math.cos(ry)*.08);t.rotation.y=ry;C.add(t);solid(x,z,.6)}
 /* 석순(바위 색 원뿔 무리) */
 function stal(x,z,h,r,col,sk){const c=col===undefined?ST[sk%4]:col;for(let k=0;k<3;k++){const a=hash(k,sk,61)*6.28,q=k?r*1.1:0,hh=h*(k?.45+hash(k,sk,63)*.3:1),rr=r*(k?.55:1);
   P(new THREE.ConeGeometry(rr,hh,7),c,x+Math.cos(a)*q,hh/2,z+Math.sin(a)*q,0,k,0)}boulder(r*1.1,x,z,sk,.45,c);solid(x,z,r*1.1)}
 /* 버섯(게임 식물 버섯 모양을 크게 + 빛) */
 const MK=['pw_mush','pw_mush_poison','pw_mush_censer'],MC=[0xffd9a0,0xff8a7a,0xffc46a];
 function mushroom(x,z,s,ci){const k=MK[ci],sc=ci===2?s*2.1:s*(ci===1?3.2:4.4);PG(k,x,0,z,hash(x|0,z|0,2)*6,sc);const top=(ci===2?1.4:ci===1?.71:.45)*sc;
  const h=halo(MC[ci],3.2*s,.36,x,top*.8,z);M74.anim.mush.push(h);m74light(x,z,top,7*s,MC[ci],.75);solid(x,z,.22*sc*(ci===2?.8:1)+.1)}
 /* 큰 빛버섯(새 모양): 굵은 줄기 + 넓은 갓 + 빛 점 + 갓 아래 빛 */
 const GM=[[0x7fe0c8,0x2f8f8a,0xe8fff6],[0xb89cff,0x6a4fb8,0xf4ecff],[0xffb26a,0xc0603a,0xfff0d8]];
 function giantMush(x,z,s,ci){const [cap,dark,dot]=GM[ci],parts=[],H=2.6*s;
  parts.push(pt(cyl(.32*s,.46*s,H,12),0xf1e6d2,[0,H/2,0]),pt(cyl(.6*s,.75*s,.3*s,12),0xe2d2b8,[0,.15*s,0]));
  const capG=new THREE.SphereGeometry(1.7*s,22,12,0,Math.PI*2,0,Math.PI*.5);parts.push(pt(capG,cap,[0,H-.1*s,0],[0,0,0],[1,.55,1]));
  parts.push(pt(new THREE.CylinderGeometry(1.7*s,1.25*s,.22*s,22,1,true),dark,[0,H-.18*s,0]));
  parts.push(pt(new THREE.CircleGeometry(1.62*s,22),0xf4e3c4,[0,H-.2*s,0],[Math.PI/2,0,0]));
  PARTS(parts,x,z,hash(x|0,z|0,9)*6);
  for(let i=0;i<9;i++){const a=hash(i,x|0,71)*6.28,q=(.35+hash(i,z|0,73)*.55)*1.55*s,y=H-.1*s+Math.sqrt(Math.max(0,1-(q/(1.7*s))**2))*.55*1.7*s;G(new THREE.SphereGeometry(.13*s,8,6),dot,x+Math.cos(a)*q,y,z+Math.sin(a)*q,0,0,0,1,.5,1)}
  const h=halo(cap,5.2*s,.38,x,H*.85,z);M74.anim.mush.push(h);halo(cap,3*s,.32,x,.4,z);m74light(x,z,H*.7,11*s,cap,1.1);solid(x,z,.5*s)}
 /* 수정 무리 */
 function crystals(x,z,s,ci){const col=CRY[ci],n=4+((hash(x|0,z|0,3)*3)|0);for(let k=0;k<n;k++){const a=k/n*6.28+hash(k,x|0,5),r=k?.38*s:0,h=s*(1.5+hash(k,1,z|0)*1.4)*(k?.7:1.15),tilt=k?.45:.06,w=.24*s*(k?.8:1.15);
   const g=mg([pt(cyl(w,w,h*.78,6),col,[0,h*.39,0]),pt(new THREE.ConeGeometry(w,h*.3,6),col,[0,h*.78+h*.15,0])]);g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.cos(a)*tilt,a,Math.sin(a)*tilt)).setPosition(x+Math.cos(a)*r,0,z+Math.sin(a)*r));add(glowCh,g,x,z)}
  boulder(.75*s,x,z,(x*3|0),.5);halo(col,3.2*s,.42,x,s*1.1,z);m74light(x,z,s*1.2,8*s,col,.85);solid(x,z,.75*s)}
 /* 광석 바위(캐는 광물) = 79차 광물 모양 */
 const OREK=['coal','iron','copper','ti','silver','gold'];
 function oreRock(x,z,t,s=1,ry=0){const gk='cv3_'+t;if(!GEO[gk]){const g=ore79Geo(t,'rockB',1);if(!g)return;GEO[gk]=g}s*=2.1;PG(gk,x,0,z,ry,s);solid(x,z,.55*s);if(t==='gold'||t==='ti'||t==='silver')m74light(x,z,1,5,t==='gold'?0xffd860:t==='ti'?0x9fe8ff:0xe8f0ff,.6)}
 /* 벽 광맥: 벽에 박힌 광석 덩이 */
 function veins(x0,z0,x1,z1,n,sk){for(let i=0;i<n;i++){const t=hash(i,sk,81),x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;let wz=z;for(let d=0;d<12;d+=.3){if(!mineFloorAt(x,z-d)){wz=z-d;break}}
   const s=.3+hash(i,sk,83)*.45,c=ORE[[0,1,2,3,5][i%5]];P(lump,c,x+(hash(i,sk,85)-.5),.6+hash(i,sk,87)*2.6,wz-.4-hash(i,sk,89)*.8,i,i*.7,0,s,s*.85,s);if(i%3===0)G(new THREE.OctahedronGeometry(s*.32,0),i%2?0xfff0a8:0xd8fff4,x,.9+hash(i,sk,91)*2,wz-.3,i,0,0)}}

 /* ================= 철길 ================= */
 const curves=CV103.rails.map((pts,i)=>{const S=CV103.stations[0],p=pts.slice(),a=p[0],b=p[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);p[0]=[a[0]+(b[0]-a[0])/L*6.2,a[1]+(b[1]-a[1])/L*6.2];return railway(p)});
 for(const t of CV103.tun.filter(t=>!t.rail&&t.w>=3.7))timberRun(t.p,14,2,4.6);
 /* 철길 동굴길: 철길 옆 등 기둥(번갈아) + 벽에 기댄 갱목 받침 */
 CV103.tun.filter(t=>t.rail).forEach((t,ti)=>{let n=0;for(let i=1;i<t.p.length;i++){const a=t.p[i-1],b=t.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  for(let u=6;u<L;u+=9){const x=a[0]+dx*u,z=a[1]+dz*u,px=dz,pz=-dx,l=wallDist(x,z,-px,-pz),r=wallDist(x,z,px,pz);if(l>9||r>9)continue;n++;const sd=n%2?1:-1,w=(sd>0?r:l);
   if(n%2===0){const lx=x+px*sd*2.6,lz=z+pz*sd*2.6;lampPost(lx,lz,Math.atan2(-px*sd,-pz*sd),2.4)}
   else{const cx=x+px*sd*(w-.45),cz=z+pz*sd*(w-.45),yaw=Math.atan2(dx,dz);for(const o of[-1.5,1.5]){P(cyl(.18,.22,3.3,10),W1,cx+dx*o-px*sd*.12,1.65,cz+dz*o-pz*sd*.12);P(cyl(.21,.21,.06,10),END,cx+dx*o-px*sd*.12,3.32,cz+dz*o-pz*sd*.12);solid(cx+dx*o,cz+dz*o,.25)}
    for(let k=0;k<7;k++)RB(.18,.4,3.6,[W0,W1,W2][k%3],cx+px*sd*.12,.25+k*.43,cz+pz*sd*.12,0,yaw,0);if(n%4===1)lampHead(cx-px*sd*.3,2.3,cz-pz*sd*.3,0xffe2a0,9,.9)}}}});

 /* ================= 역 ================= */
 function station(nm,curve,flip){const p=curve.getPointAt(1),tg=curve.getTangentAt(1),yaw=Math.atan2(tg.x,tg.z);let nx=tg.z,nz=-tg.x;if(nz>0){nx=-nx;nz=-nz}if(flip){nx=-nx;nz=-nz}
  bufferStop(curve);const cx=p.x-tg.x*7+nx*3.5,cz=p.z-tg.z*7+nz*3.5;
  /* 나무 마루 */
  for(let u=-7;u<=7;u+=.48)RB(3.6,.12,.44,[W0,W1,W2][((Math.round(u*2)%3)+3)%3],cx+tg.x*u,.3,cz+tg.z*u,0,yaw,0);
  for(const sd of[-1,1])RB(.22,.34,14.6,WD,cx+nx*sd*1.85,.17,cz+nz*sd*1.85,0,yaw,0);
  /* 지붕: 기둥 넷 + 청록 판 지붕 + 크림 테두리 */
  for(const u of[-5,5])for(const sd of[-1,1]){const x=cx+tg.x*u+nx*sd*1.5,z=cz+tg.z*u+nz*sd*1.5;P(cyl(.11,.13,3.0,10),W1,x,1.8,z);solid(x,z,.2)}
  RB(4.2,.14,11.6,TEAL,cx,3.32,cz,0,yaw,-.06*Math.sign(nx||1));RB(4.3,.08,11.7,CR,cx,3.22,cz,0,yaw,0);for(let u=-5;u<=5;u+=1.25)RB(4.24,.05,.1,TEAL2,cx+tg.x*u,3.41,cz+tg.z*u,0,yaw,0);
  lampHead(cx+tg.x*-2.6,2.7,cz+tg.z*-2.6,0xffe2a0,12,1.1);lampHead(cx+tg.x*2.6,2.7,cz+tg.z*2.6,0xffe2a0,12,1.1);
  /* 자판기(앞이 철길 쪽) · 쓰레기통 · 의자 · 표지판 */
  const fy=Math.atan2(-nx,-nz),bx=cx+nx*1.05,bz=cz+nz*1.05;
  PG('lk_vend',bx+tg.x*-3.2,.36,bz+tg.z*-3.2,fy);PG('pv79',bx+tg.x*-1.2,.36,bz+tg.z*-1.2,fy);PG('lk_recycle',bx+tg.x*.9,.36,bz+tg.z*.9,fy);
  if(GEO.pv79_glow)G(GEO.pv79_glow,null,bx+tg.x*-1.2,.36,bz+tg.z*-1.2,0,fy);
  PG('lk_seat_bench',bx+tg.x*3.6,.36,bz+tg.z*3.6,fy);
  board(cx+tg.x*-6.2+nx*.2,cz+tg.z*-6.2+nz*.2,fy,'🚃 '+nm);
  m74light(cx,cz,2.5,16,0xffe6c0,.9);
  return{cx,cz,nx,nz,p,tg}}
 const ST_=[];for(let i=1;i<CV103.stations.length;i++){const s=CV103.stations[i];let best=0,bd=1e9;curves.forEach((c,k)=>{const e=c.getPointAt(1),d=Math.hypot(e.x-s[1],e.z-s[2]);if(d<bd){bd=d;best=k}});
  ST_.push(Object.assign(station(s[0],curves[best]),{nm:s[0],ci:best}))}
 /* 사람 광차·짐 광차 */
 curves.forEach((c,i)=>{const L=c.getLength();onCurve(c,1-5.2/L,pcartParts(),true);onCurve(c,.42+hash(i,1,5)*.2,cartParts(true,ORE[i%4]));if(i%2)onCurve(c,.25,cartParts(false))});

 /* ================= 중앙 역(광부 마을) ================= */
 {const S=CV103.stations[0],x=S[1],z=S[2];
  /* 돌 광장 + 회전판 */
  P(new THREE.CylinderGeometry(11,11.4,.12,40),0xcfc3b0,x,.06,z);for(let k=0;k<40;k++){const a=k/40*6.28;P(box(1.5,.02,.06),0xb8ab96,x+Math.cos(a)*7.6,.125,z+Math.sin(a)*7.6,0,-a,0)}
  P(new THREE.CylinderGeometry(5.4,5.4,.2,36),W1,x,.14,z);P(new THREE.TorusGeometry(5.4,.12,8,40),DK,x,.24,z,Math.PI/2);for(let u=-5;u<=5;u+=.6)RB(.5,.06,10.4*Math.sqrt(Math.max(.05,1-(u/5.4)**2)),[W0,W2][Math.round(u/.6)&1],x+u,.27,z);
  for(const sd of[-.75,.75])RB(.1,.12,10.6,DK,x+sd,.33,z);
  PARTS(pcartParts(),x,z,.9,.27);m74light(x,z,2,16,0xffe0b0,.9);
  /* 역 건물 = 게임 자판기 가게 모양 + 표지판 + 자판기 줄 */
  PG('lk_shop',x-10,0,z-13.5,0,1);solid(x-10,z-13.5,4);
  for(const [k,dx] of[['lk_vend',2.4],['pv79',4.4],['lk_recycle',6.6]])PG(k,x+dx,.12,z-12.2,0);if(GEO.pv79_glow)G(GEO.pv79_glow,null,x+4.4,.12,z-12.2);
  board(x+10,z-11.6,0,'🚃 중앙 역',1);
  for(let k=0;k<8;k++){const a=k/8*6.28+.2;lampPost(x+Math.cos(a)*12.4,z+Math.sin(a)*12.4,-a+Math.PI/2)}
  /* 마을 꾸밈: 모닥불·통나무 의자·짐 더미·드럼통 */
  {const fx=x-14,fz=z+8;PG('lk_fire',fx,0,fz,.3,1);for(let k=0;k<3;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(.3-k*.07,.75+k*.2,8),new THREE.MeshBasicMaterial({color:[0xff8a3a,0xffb347,0xffe07a][k]}));f.position.set(fx,.5+k*.1,fz);C.add(f);M74.anim.fire.push(f)}
   halo(0xffa24a,5,.5,fx,1,fz);m74light(fx,fz,1.2,14,0xffb060,1.2);for(const a of[.4,2.3,4.2])P(cyl(.27,.27,1.8,12),W1,fx+Math.cos(a)*2.6,.27,fz+Math.sin(a)*2.6,0,-a+Math.PI/2,Math.PI/2)}
  PG('lk_pallet',x+15,0,z+6,.3,1.1);PG('supcrate',x+15.4,.26,z+6.2,.5);PG('lk_drum_1',x+17,0,z+4,.2);PG('lk_drum_2',x+16.8,0,z+8.6,1);PG('lk_drum_3',x+13.6,0,z+3.6,2)}

 /* ================= 옛 광산: 채굴장(비계·권양탑·광맥·광석) ================= */
 {const hx=258,h0=M74.halls[3];let wz=-60;for(let d=0;d<90;d+=.4)if(!mineFloorAt(hx,h0[1]-d)){wz=h0[1]-d;break}
  CV3.spots.mine=[hx+2,wz+10.5];
  /* 비계: 벽을 따라 나무 기둥·발판 두 층·사다리 */
  const sx0=hx-16,sx1=hx+6,sz=wz+2.2;
  for(let x=sx0;x<=sx1;x+=2.4){for(const dz of[0,1.3]){P(cyl(.1,.12,4.2,8),W1,x,2.1,sz+dz);solid(x,sz+dz,.15)}}
  for(const y of[1.6,3.2])for(let n=0;n<3;n++)RB(sx1-sx0+.6,.1,.42,[W0,W1,W2][n],(sx0+sx1)/2,y,sz+.2+n*.44);
  for(const y of[1.1,2.7])RB(sx1-sx0+.6,.08,.08,WD,(sx0+sx1)/2,y+1,sz+1.32);
  {const lx=sx0+6;for(const sd of[-.25,.25])P(cyl(.05,.05,3.4,6),WD,lx+sd,1.7,sz+1.6,-.12,0,0);for(let k=0;k<7;k++)P(cyl(.035,.035,.5,6),W2,lx,.35+k*.45,sz+1.6+k*.054,0,0,Math.PI/2)}
  veins(sx0-6,sz+.5,sx1+10,sz+.5,46,7);
  lampHead(sx0+3,3.0,sz+1.4,0xfff0c0,10,1);lampHead(sx1-3,3.0,sz+1.4,0xfff0c0,10,1);
  /* 권양탑: 나무 탑 + 빨간 바퀴 + 수직갱 구멍 */
  {const tx=hx+16,tz=wz+7,H=7.4,p=[];
   for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){p.push(lkBeam([a*1.7,0,b*1.7],[a*.75,H,b*.75],.3,.3,W1))}
   for(const y of[2.2,4.4])for(const [a0,b0,a1,b1] of[[-1,-1,1,-1],[-1,1,1,1],[-1,-1,-1,1],[1,-1,1,1]]){const k=1-y/H*.56;p.push(lkBeam([a0*1.7*k,y,b0*1.7*k],[a1*1.7*k,y,b1*1.7*k],.2,.2,W0))}
   for(const [a0,b0,a1,b1] of[[-1,1,1,1],[-1,-1,1,-1]])p.push(lkBeam([a0*1.7,.1,b0*1.7],[a1*1.2,3.3,b1*1.2],.14,.14,WD));
   p.push(pt(lkRb(2.3,.22,2.3,.06,.03),W2,[0,H,0]),pt(new THREE.TorusGeometry(1.0,.13,8,26),RED,[0,H+1.05,0]),pt(cyl(.16,.16,2.5,10),DK,[0,H+1.05,0],[Math.PI/2,0,0]));
   for(let k=0;k<6;k++){const a=k/6*Math.PI;p.push(lkRod([0,H+1.05,0],[0,H+1.05+Math.sin(a)*.95,Math.cos(a)*.95],.04,RED))}
   for(const sd of[-1,1])p.push(lkBeam([0,H,sd*.9],[0,H+1.05,sd*.15],.12,.12,DK));
   p.push(lkRod([0,H+.1,1],[0,.9,1],.025,DK),pt(lkRb(1,1,1,.06,.02),YEL,[0,1.2,1]),pt(lkRb(1.04,.08,1.04,.03,.02),DK,[0,1.72,1]));
   PARTS(p,tx,tz,.1);P(new THREE.CircleGeometry(1.45,20),0x141218,tx,.03,tz,-Math.PI/2);P(new THREE.TorusGeometry(1.5,.18,6,20),W2,tx,.1,tz,Math.PI/2);
   for(const [a,b] of[[-1.7,-1.7],[1.7,-1.7],[-1.7,1.7],[1.7,1.7]])solid(tx+a,tz+b,.4);lampHead(tx-2.4,3.1,tz+2.2,0xfff0c0,12,1.1);m74light(tx,tz,6,14,0xfff4dc,.8)}
  /* 짧은 철길 + 짐 광차 둘 + 광석 더미 */
  const spur=railway([[hx-30,wz+11],[hx-14,wz+11.5],[hx+2,wz+11],[hx+10,wz+10]]);onCurve(spur,.55,cartParts(true,ORE[5]));onCurve(spur,.82,cartParts(true,ORE[0]));bufferStop(spur);
  for(const [x,z,t,s] of[[hx-8,wz+6,'gold',1.1],[hx-2,wz+7.5,'iron',1],[hx+4,wz+5.6,'copper',1.05],[hx-12,wz+16,'coal',1.1],[hx+12,wz+15,'silver',1],[hx-1,wz+17.5,'ti',.95],[hx-20,wz+7,'iron',.9],[hx+7,wz+19,'coal',1]])oreRock(x,z,t,s,hash(x|0,z|0,3)*6);
  for(let n=0;n<7;n++)boulder(.28+hash(n,1,5)*.16,hx-5+(hash(n,2,5)-.5)*2.4,wz+13.8+hash(n,3,5),n+40,.7,ORE[n%4]);
  if(GEO.lk_pick_adv)P(GEO.lk_pick_adv,null,hx-4,.36,wz+9,0,.4,.35,1.1,1.1,1.1);
  PG('lk_drum_0',hx+14,0,wz+13,.2);PG('lk_drum_2',hx+15,0,wz+12,.9);PG('lk_pallet',hx-18,0,wz+14,.2,1.1);PG('supcrate',hx-17.6,.26,wz+14,.4);
  lampPost(hx-10,wz+14,.3);lampPost(hx+9,wz+13,-.4)}
 /* 광산 전체: 광석 바위 흩뿌리기 */
 for(const hi of[3,4,5,6,7]){const h=M74.halls[hi];for(let q=0;q<Math.round(h[2]*h[3]/90);q++){const a=hash(hi,q,141)*6.28,r=Math.sqrt(hash(hi,q,143))*.86,x=h[0]+Math.cos(a)*h[2]*r,z=h[1]+Math.sin(a)*h[3]*r;if(!free(x,z,1.4,3))continue;oreRock(x,z,OREK[(hash(hi,q,147)*6)|0],.9+hash(hi,q,149)*.3,q)}}

 /* ================= 버섯 숲 ================= */
 {const h=M74.halls[16],cx=h[0]+2,cz=h[1]+8;CV3.spots.mush=[cx,cz+4];
  for(const [dx,dz,s,ci] of[[-6,-6,1.6,0],[5,-9,1.2,1],[11,-1,.95,0],[-13,2,1.0,2],[-3,-14,1.3,1],[15,-12,1.4,2],[-17,-10,1.1,0],[-9,9,.9,1],[9,8,1.05,2],[19,3,.8,0],[-22,0,.85,1]])if(free(cx+dx,cz+dz,1,0))giantMush(cx+dx,cz+dz,s,ci);
  for(let n=0;n<240;n++){const a=hash(n,1,23)*6.28,r=Math.sqrt(hash(n,2,23)),x=h[0]+Math.cos(a)*h[2]*.95*r,z=h[1]+Math.sin(a)*h[3]*.95*r,k=hash(n,3,23);if(!free(x,z,k<.12?1.6:.5,0))continue;if(Math.hypot(x-CV3.spots.mush[0],z-CV3.spots.mush[1])<4)continue;
   if(k<.12)giantMush(x,z,.8+hash(n,4,23)*.7,n%3);else if(k<.3)mushroom(x,z,.7+hash(n,5,23)*.6,n%3);else PG(MK[n%2],x,0,z,n,1.1+hash(n,6,23)*1.2)}
  for(const hi of[17,18,19])for(let n=0;n<24;n++){const hh=M74.halls[hi],a=hash(n,hi,29)*6.28,r=Math.sqrt(hash(n,hi,31))*.85,x=hh[0]+Math.cos(a)*hh[2]*r,z=hh[1]+Math.sin(a)*hh[3]*r;if(!free(x,z,1.2,0))continue;n%4?mushroom(x,z,.8,n%3):giantMush(x,z,.8,n%3)}
  for(let n=0;n<60;n++){const a=hash(n,9,23)*6.28,r=Math.sqrt(hash(n,8,23)),x=h[0]+Math.cos(a)*h[2]*r,z=h[1]+Math.sin(a)*h[3]*r;if(!free(x,z,.8,0))continue;
   for(const [ox,oz,rr] of[[0,0,1],[.5,-.3,.65],[-.45,.25,.55]])add(chunks,lkShade(pt(new THREE.SphereGeometry(1,10,6,0,6.28,0,Math.PI/2),[0x5f9f45,0x6bab4c,0x55933e][n%3],[x+ox,0,z+oz],[0,0,0],[rr*.9,rr*.38,rr*.8]),.8,1.1),x,z)}
  /* 늪 둘레 빛 */
  const L=CV103.lakes[1];for(let n=0;n<16;n++){const a=n/16*6.28,x=L[0]+Math.cos(a)*(L[2]+1.2),z=L[1]+Math.sin(a)*(L[3]+1.2);if(free(x,z,.3,0))G(new THREE.SphereGeometry(.12,8,6),0xb8ffd8,x,.25,z)}}

 /* ================= 수정 동굴 ================= */
 {const L=CV103.lakes[3],h=M74.halls[11];CV3.spots.crys=[L[0]+4,L[1]+L[3]+8];
  for(const [dx,dz,sz,ci] of[[-10,15,1.6,1],[15,16,1.3,0],[-19,9,1.1,2],[22,9,.9,1],[4,19,.8,2]])crystals(L[0]+dx,L[1]+L[3]+dz,sz,ci);
  for(let n=0;n<26;n++){const a=n/26*6.28+hash(n,1,7)*.2,q=1.12+hash(n,2,7)*.5,x=L[0]+Math.cos(a)*L[2]*q,z=L[1]+Math.sin(a)*L[3]*q;if(free(x,z,1,0))crystals(x,z,.9+hash(n,3,7)*1.1,n%3)}
  for(let n=0;n<150;n++){const a=hash(n,1,17)*6.28,r=Math.sqrt(hash(n,2,17)),x=h[0]+Math.cos(a)*h[2]*r,z=h[1]+Math.sin(a)*h[3]*r;if(!free(x,z,1.2,2))continue;hash(n,3,17)<.55?crystals(x,z,.6+hash(n,4,17)*1.2,n%3):stal(x,z,1.6+hash(n,5,17)*2.4,.5+hash(n,6,17)*.5,0x8a84a8,n)}
  for(const hi of[12,13,14,15])for(let n=0;n<16;n++){const hh=M74.halls[hi],a=hash(n,hi,29)*6.28,r=Math.sqrt(hash(n,hi,31))*.85,x=hh[0]+Math.cos(a)*hh[2]*r,z=hh[1]+Math.sin(a)*hh[3]*r;if(free(x,z,1,0))crystals(x,z,.6+hash(n,hi,33)*.8,n%3)}
  for(let n=0;n<30;n++){const a=hash(n,5,19)*6.28,q=Math.sqrt(hash(n,6,19))*.9,x=L[0]+Math.cos(a)*L[2]*q,z=L[1]+Math.sin(a)*L[3]*q,sp=glow(CRY[n%3],.5+hash(n,7,19)*.6,.5);sp.position.set(x,-.05,z);C.add(sp);M74.anim.mush.push(sp)}}

 /* ================= 지하 호수: 낚시 잔교·카약 ================= */
 {const L=CV103.lakes[0],px=214;let sz=-330;for(let d=0;d<90;d+=.3){if(m74hall(px,L[1]-d,L)<-.25){sz=L[1]-d;break}}
  /* 북쪽 물가에서 호수 쪽(남, 카메라 쪽)으로 뻗은 잔교 */
  const len=13,z0=sz-2.6,z1=sz+len;CV3.spots.lake=[px+.2,sz+3.2];CV3.pier={x:px,za:Math.min(z0,z1),zb:Math.max(z0,z1),y:.42};
  for(let z=z0;z<z1;z+=.46)RB(2.6,.12,.42,[W0,W1,W2][Math.round(z*2.2)&1],px,.36,z,0,0,(hash(z*10|0,1,3)-.5)*.03);
  for(const sd of[-1,1])RB(.18,.2,len+2.6,WD,px+sd*1.25,.26,(z0+z1)/2);
  for(let z=sz+1;z<z1;z+=3.2)for(const sd of[-1,1])P(cyl(.14,.16,1.6,8),WD2,px+sd*1.3,-.3,z);
  for(const z of[sz+3,z1-.6])for(const sd of[-1,1]){P(cyl(.1,.1,1.4,8),W1,px+sd*1.3,1.0,z);if(sd<0||z>sz+5)lampHead(px+sd*1.3,1.9,z,0xffe2a0,10,1.1)}
  PG('lk_drum_1',px+.75,.42,z1-1.6,.3,.75);PG('supcrate',px-.7,.42,z1-2.8,.4,.75);
  if(GEO.b81_kayak){add(chunks,pt(GEO.b81_kayak,null,[px+2.8,-.06,z1-3],[0,.1,0],[1,1,1]),px,z1);if(GEO.b81_paddle)P(GEO.b81_paddle,null,px+2.8,.18,z1-3,0,1.5,0)}
  if(GEO.rod)P(GEO.rod,null,px-.9,.42,z1-1,-.9,2.9,0,1.2,1.2,1.2);
  /* 물가: 낚시 오두막 · 생선 통 · 표지판 · 등 */
  if(GEO.pr_shack){PG('pr_shack',px-8.5,0,sz-6.5,0,1);solid(px-8.5,sz-6.5,3.2)}
  PG('lk_drum_3',px+4.2,0,sz-3,.2);PG('lk_pallet',px+6,0,sz-4.2,.1);PG('supcrate',px+6.2,.26,sz-4,.6);board(px+3.2,sz-1.6,0,'🎣 지하 호수 낚시터',.8);
  lampPost(px-4,sz-1.2,0,2.4,0xbfe6ff);lampPost(px+9,sz-1.4,0,2.4,0xbfe6ff);
  /* 물고기 그림자(빛 점 + 짙은 몸) */
  for(let n=0;n<22;n++){const a=hash(n,3,41)*6.28,q=.2+Math.sqrt(hash(n,4,41))*.7,x=L[0]+Math.cos(a)*L[2]*q,z=L[1]+Math.sin(a)*L[3]*q;
   for(let f=0;f<4;f++){const ox=(hash(n,f,43)-.5)*2.2,oz=(hash(n,f,45)-.5)*2.2,m=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0x0e3448,transparent:true,opacity:.55,depthWrite:false}));m.scale.set(.55,.2,1.5);m.rotation.y=a+f*.3;m.position.set(x+ox,-.06,z+oz);C.add(m)}
   const sp=glow(0x9fe8ff,.9,.45);sp.position.set(x,-.04,z);C.add(sp);M74.anim.mush.push(sp)}
  /* 둘레 등 */
  for(let n=0;n<14;n++){const a=n/14*6.28,x=L[0]+Math.cos(a)*(L[2]+5),z=L[1]+Math.sin(a)*(L[3]+5);if(free(x,z,.4,0))lampPost(x,z,-a-Math.PI/2,2.3,0xbfe6ff)}}

 /* ================= 어디에나: 석순·벽가 바위·웅덩이·드럼통 ================= */
 M74.halls.forEach((h,hi)=>{const th=h[5];if(th===2||th===3)return;const n=Math.round(h[2]*h[3]*Math.PI/420);let put=0;for(let q=0;q<n*4&&put<n;q++){const a=hash(hi,q,91)*6.28,r=Math.sqrt(hash(hi,q,93))*.9,lx=Math.cos(a)*h[2]*r,lz=Math.sin(a)*h[3]*r,x=h[0]+lx*h.c-lz*h.s,z=h[1]+lx*h.s+lz*h.c,k=hash(hi,q,97);
  if(!free(x,z,1.4,3))continue;if(Math.hypot(x-CV103.stations[0][1],z-CV103.stations[0][2])<16)continue;put++;
  if(k<.45)stal(x,z,1.4+k*4,.45+k*.6,undefined,q+hi*7);else if(k<.7){rockPile(x,z,.6+k*.6,3,q+hi*7);solid(x,z,.8)}else if(k<.8&&th===4){}else if(k<.86){PG('lk_drum_'+(q%4),x,0,z,k*9);solid(x,z,.5)}else if(k<.92){PG('lk_pallet',x,0,z,k*7,1.1);solid(x,z,.8)}}});
 for(const [hi,h] of M74.halls.entries()){for(let n=0;n<Math.round((h[2]+h[3])*.5);n++){const a=hash(hi,n,41)*6.28,r=.75+.3*hash(hi,n,43),x=h[0]+h[2]*r*Math.cos(a),z=h[1]+h[3]*r*Math.sin(a);const w=m74wAt(x,z);if(w<.2||w>2.4||railNear(x,z,2.5))continue;
   h[5]===3?stal(x,z,1.2+hash(hi,n,45)*2.6,.4+hash(hi,n,47)*.4,0x8a84a8,n):boulder(.3+.5*hash(hi,n,47),x,z,n+hi*3,.75,h[5]===2?0x7c8a76:undefined)}}
 /* 동굴길 바닥 석순(드문드문) */
 for(const t of CV103.tun){for(const s of t.seg){const L=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]);for(let u=4;u<L;u+=5.5){const a=s[0],b=s[1],x=a[0]+(b[0]-a[0])*u/L,z=a[1]+(b[1]-a[1])*u/L,nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L,sd=hash(u|0,x|0,5)<.5?-1:1,q=t.w-1.2;
   const X=x+nx*sd*q,Z=z+nz*sd*q;if(!free(X,Z,.6,2.2))continue;const kk=hash(u|0,z|0,7);kk<.35?stal(X,Z,1+hash(u|0,x|0,9)*2.2,.35+hash(u|0,z|0,11)*.3,undefined,u|0):kk<.75?rockPile(X,Z,.4+hash(u|0,x|0,13)*.4,3,u|0,.6):kk<.85?(PG('lk_drum_'+((u|0)%4),X,0,Z,kk*9),solid(X,Z,.5)):(PG('supcrate',X,0,Z,kk*7,.9),solid(X,Z,.6))}}}

 /* ===== 합치기 + 빛 굽기 ===== */
 const mat=m74mat({}),gmat=new THREE.MeshBasicMaterial({vertexColors:true});
 for(const parts of chunks.values()){const g=mg(parts);m74bake(g,0);C.add(new THREE.Mesh(g,mat))}
 for(const parts of glowCh.values()){const g=mg(parts);C.add(new THREE.Mesh(g,gmat))}
 m74terrain(C);cv90Floor(C);
 {const R=M74.I1*M74.c,E=4000,m=new THREE.MeshLambertMaterial({color:new THREE.Color(0x4a4853).convertSRGBToLinear()});for(const [ax,bx,az,bz] of[[-R-E,R+E,-R-E,-R-260],[-R-E,R+E,R+260,R+E],[-R-E,-R-260,-R-260,R+260],[R+260,R+E,-R-260,R+260]]){const g=new THREE.PlaneGeometry(bx-ax,bz-az);g.rotateX(-Math.PI/2);const o=new THREE.Mesh(g,m);o.position.set((ax+bx)/2,M74.HT,(az+bz)/2);C.add(o)}}
 {const LC=[0x1d5a7e,0x2a8a72,0x2a6f8f,0x2c3274],RC=[0x5fc4e6,0x8affc4,0x7fd8f0,0xc8a8ff],RO=[.05,.18,.14,.09];for(const o of C.children){if(!o.isMesh||!o.material||!o.material.isMeshBasicMaterial)continue;const g=o.geometry.type;if(g!=='CircleGeometry'&&g!=='RingGeometry')continue;
  let bi=-1,bd=1e9;CV103.lakes.forEach((l,i)=>{const d=Math.hypot(o.position.x-l[0],o.position.z-l[1]);if(d<bd){bd=d;bi=i}});if(bi<0||bd>3)continue;o.material=o.material.clone();o.material.color.set(g==='CircleGeometry'?LC[bi]:RC[bi]).convertSRGBToLinear();if(g==='RingGeometry')o.material.opacity=RO[bi]}}
 CV3.tris=M74.tris;CV3.st=ST_.map(s=>({nm:s.nm,x:s.cx,z:s.cz}));CV3.spots.hub=[CV103.stations[0][1]+3,CV103.stations[0][2]-4];
 {const c=curves[0];let best=null;for(let t=0;t<=1;t+=.002){const p=c.getPointAt(t);if(!best||Math.abs(p.x-108)<Math.abs(best.x-108))best=p}CV3.spots.tunnel=[best.x,best.z+2.4]}
 CV3.built=performance.now()-t0}
caveRoom90=caveRoom103;caveRoom74=caveRoom103;
{const _od=onDock;onDock=function(x,z){if(INT.on&&INT.kind==='cave'&&Math.abs(x-INT.x-MINE.ox)<CV103.R+10&&Math.abs(z-INT.z-MINE.oz)<CV103.R+10){const q=CV3.pier,lx=x-INT.x-MINE.ox,lz=z-INT.z-MINE.oz;if(q&&Math.abs(lx-q.x)<1.3&&lz>q.za&&lz<q.zb)return CV3.pierDock||(CV3.pierDock={y:INT.y+q.y});return mineFloorDock}return _od(x,z)}}
/* 빛: 동굴 느낌 나게 조금 어둡게(구운 불빛이 살게) */
{const _il=intLight;intLight=function(dk){_il(dk);if(INT.kind==='cave'&&INT.on){hemi.intensity=CV3.hemi||.12;sun.intensity=CV3.sun||.1;INT.L.distance=13;INT.L.intensity=.75;if(CV3.air){scene.fog.near=5000;scene.fog.far=9000}}}}
