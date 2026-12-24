'use strict';
/* ===== 89차(디자인, 기획자 11-29 07:58): 섬 넷 없앰 · 겨울 특수 보급지 · 난파선 =====
   기획자: '내가 동그라미 친 섬들 전부 없애 줘, 해수면도 깊은 바다로 달라지겠지', '오른쪽 아래 섬 없앤 곳 주변에 난파선 하나 좀 크게',
           '벽으로 쳐져 있는 특수 보급지(물개섬)를 겨울 테마로 바꾸고, 동북섬 특수 보급지 있던 곳을 없애고 그쪽으로 옮겨'.
   - 섬·항구·보급지 목록은 core.js(서버도 같은 땅): ISLE_OFF에 조약돌섬·안개섬·이끼섬·물개섬, 이끼섬 항구 뺌(PORT_SITES·PORT_SAFE),
     보급지 4·5·17·18 비움, SPSUP(벽 분지 특수 보급지)를 동북섬 동쪽 (906,201)로. 깊은 바다는 isles73.js가 땅에서 다시 재서 저절로 바뀌어요.
   ① 없앤 섬의 흔적: 조약돌섬·안개섬 특수 보급섬(isles73 SI73)·지도 점.
   ② 겨울 특수 보급지: sp82.js plCrater를 감싸서 같은 모양으로 짓고 색만 겨울로 — 눈 덮인 테두리·눈 쌓인 턱·서리 낀 바위, 다져진 눈 경사로,
      고드름, 벽 밑 눈 더미, 언 웅덩이, 눈 쌓인 나무·소품, 마른 풀·눈 덩이·빨간 겨울 열매, 경사로 아래 눈사람.
   ③ 난파선(WR89): 90차에 기획자가 찍은 (874,776)으로 옮기고 1.55배(약 46m)로 키웠어요(89차: 옛 이끼섬과 본섬 사이, 길이 약 30m). 뱃머리가 물에 박히고 고물이 들린 채 옆으로 살짝 기운 낡은 나무 범선.
      부러진 앞돛대, 찢어진 돛, 갑판 구멍(뚫린 옆구리), 고물 선실·조타륜·통·상자, 물 위 잔해, 뱃머리 앞 암초.
      걸을 수 있어요(props.js PRF 방식): 물에 잠긴 뱃머리나 카메라 쪽 부서진 난간 틈으로 헤엄쳐 올라와 고물까지. 선실·돛대·통 등은 막혀요. */
const I89={};

/* ---------- ① 없앤 섬의 흔적 ---------- */
if(typeof SI73!=='undefined')SI73.length=0;   /* 조약돌섬·안개섬 특수 보급섬(경계병·상자·꾸밈) 없음 */
if(typeof PLACES!=='undefined')for(let i=PLACES.length-1;i>=0;i--)if(/^(si3|si5|sx\d+)$/.test(PLACES[i].k))PLACES.splice(i,1);

/* ---------- ② 겨울 특수 보급지 ---------- */
const W89C={rock:[0x6a7380,0x77808d,0x85909c,0x707986],rockD:0x47505e,moss:[0xeef3f8,0xe5ecf3,0xf3f7fb],lip:[0xf2f6fa,0xe6edf4,0xd9e4ee],
 stn:[0x8d97a3,0x77818d,0x9ea7b1,0x838d99],stnL:[0xc2c9d0,0xb5bdc5,0xcdd3d9],mortar:0x525a65};
/* 소품·바위 위에 살짝 쌓인 눈(위를 보는 면만, 옆면 색은 그대로라 천막·위장망·통이 눈에 띄어요) */
function w89Dust(src,k=.62){const g=src.clone();if(!g.attributes.normal)g.computeVertexNormals();const n=g.attributes.normal.array,c=g.attributes.color;if(!c)return g;const a=c.array;
 for(let i=0;i<a.length;i+=3){const s=sm(.5,.88,n[i+1])*k;if(s<=0)continue;a[i]=lerp(a[i],WNTC.snow.r*.95,s);a[i+1]=lerp(a[i+1],WNTC.snow.g*.95,s);a[i+2]=lerp(a[i+2],WNTC.snow.b*.97,s)}c.needsUpdate=true;return g}
/* 테두리·분지 장식: 서리 낀 마른 풀 + 밑동 눈 */
function w89Tuft(p,x,y,z,s,sd){const G=[0xcfc39c,0xdcd4b8,0xbfb38c];for(let k=0;k<4;k++){const a=k*1.57+sd,r=.05*s,h=(.24+hash(k,sd,824)*.2)*s;p.push(pt(new THREE.ConeGeometry(.04*s,h,4),G[(k+sd)%3],[x+Math.cos(a)*r,y+h/2,z+Math.sin(a)*r],[(hash(k,sd,825)-.5)*.5,a,(hash(k,sd,826)-.5)*.5]))}
 p.push(pt(new THREE.IcosahedronGeometry(.16*s,0),0xf3f7fb,[x,y+.02,z],[0,sd,0],[1.3,.42,1.1]))}
/* 꽃 자리: 눈 덩이 + 가끔 빨간 겨울 열매 가지 */
function w89Flower(p,x,y,z,c,sd){const s=.8+hash(sd,2,827)*.5;p.push(pt(new THREE.IcosahedronGeometry(.24*s,1),0xf1f5f9,[x,y+.04,z],[0,sd,0],[1.25,.5,1.05]),pt(new THREE.IcosahedronGeometry(.13*s,0),0xe6edf4,[x+.16*s,y+.05,z+.06],[0,sd*2,0],[1,.55,1]));
 if(hash(sd,3,827)>.45){const h=.3+hash(sd,4,827)*.15;p.push(pt(cyl(.012,.016,h,4),0x6b4a33,[x-.05,y+h/2,z],[0,0,.22]));for(let k=0;k<3;k++)p.push(pt(new THREE.IcosahedronGeometry(.036,0),0xd5443a,[x-.1+(k-1)*.045,y+h*.85+k*.03,z+(k-1)*.03]))}}
/* 테두리 윗면·경사로(TERR 메시): 눈, 경사로는 다져진 눈길(가운데 흙이 살짝 비침) */
function w89TerrSnow(m){const g=m.geometry,P=g.attributes.position,C=g.attributes.color,S=SPSUP,R=S.rp,X=S.x,Z=S.z,c=new THREE.Color(),c2=new THREE.Color(0x9b8a74).convertSRGBToLinear(),zc=S.AZ+R.z0+R.w/2;
 for(let i=0;i<P.count;i++){const x=P.getX(i)+m.position.x,z=P.getZ(i)+m.position.z,ex=x-X,ez=z-Z;
  if(ez>S.AZ-.95&&ex>R.x0-.4&&ex<R.x2+.4){const mid=1-sm(.35,1.5,Math.abs(ez-zc));c.copy(WNTC.shade).lerp(WNTC.snow,.35).lerp(c2,.3*mid*(.55+noise(ex*.7,ez*.7,891)*.6))}
  else{const n=noise(x*.3,z*.3,892);c.copy(WNTC.snow).lerp(WNTC.shade,sm(.45,.8,n)*.55)}
  const v=.97+noise(x*1.3,z*1.3,893)*.05;C.setXYZ(i,c.r*v,c.g*v,c.b*v)}
 C.needsUpdate=true;I89.terr=(I89.terr||0)+1}
/* 고드름·눈 더미·언 웅덩이·눈사람 */
function w89Extras(){const S=SPSUP,R=S.rp,T=S.st,X=S.x,Z=S.z,G=S.h,Hr=G+S.top,Hb=G-S.dig,NO=300,NI=240;
 const O=plRRect2(S.AX,S.AZ,S.ac,NO),I=plRRect2(S.BX,S.BZ,S.bc,NI);
 const fo=i=>{const p=O[i];return p.nz>.7&&p.x>R.x0-3.2&&p.x<R.x2+2.4?0:1},fi=i=>{const p=I[i];return p.nz<-.7&&p.x>T.x0-2.4&&p.x<T.x2+2.2?0:1};
 const ice=[],ICE=[0xd8eff7,0xc4e4ef,0xe8f6fa];let ni=0;
 const icicles=(L,sg,fk,step,sd)=>{const cum=sp82Arc(L);let next=0;for(let i=0;i<L.length;i++){if(fk(i)<1||cum[i]<next)continue;const p=L[i];if(sg>0?p.nz<-.25:p.nz>.25)continue;
   next=cum[i]+step*(.6+hash(i,sd,901)*.8);const n=2+((hash(i,sd,902)*3)|0);
   for(let k=0;k<n;k++){const t=(k-(n-1)/2)*.22,len=.22+hash(i*7+k,sd,903)*.7,r=.045+hash(i,k,904)*.04,x=p.x+p.nx*sg*.2+p.nz*t,z=p.z+p.nz*sg*.2-p.nx*t;
    ice.push(pt(new THREE.ConeGeometry(r,len,5),ICE[(i+k)%3],[x,Hr-.16-len/2,z],[Math.PI,hash(i,k,905)*3,0]));ni++}}};
 icicles(O,1,fo,.85,1);icicles(I,-1,fi,.95,2);
 /* 눈 더미: 분지 벽 밑(소품 자리는 비움)·바깥 발치 */
 const occ=[[9.8,-6.6,2.2],[-11.2,-1.4,1.2],[5.4,-4.6,1],[11.9,-.9,1.2],[10.9,1.5,.9],[-9.5,-.3,.8],[-12.1,6.6,.7],[-12.4,3,.6],[6.4,-8,.6],[12.9,4.2,.6],[7.6,5,2.6],[-7.8,5.9,2.1],[3,7.4,1.8],[-1.4,2.1,1],[2.5,.7,1],[-.3,-2.5,1]];
 const snow=[],SN=[0xf3f7fb,0xe8eef5,0xdde6ef];let nd=0;
 const drift=(x,y,z,r,sd)=>{snow.push(pt(new THREE.IcosahedronGeometry(r,1),SN[sd%3],[x,y-r*.12,z],[0,sd,0],[1.35,.36,1]));if(hash(sd,1,911)>.4)snow.push(pt(new THREE.IcosahedronGeometry(r*.6,1),SN[(sd+1)%3],[x+r*.7,y-r*.1,z+r*.2],[0,sd*2,0],[1.2,.4,1]));nd++};
 {const cum=sp82Arc(I);let next=0;for(let i=0;i<NI;i++){if(fi(i)<1||cum[i]<next)continue;const p=I[i];next=cum[i]+1.8+hash(i,1,912)*2.4;const r=.45+hash(i,2,912)*.5,x=p.x-p.nx*(.35+r*.6),z=p.z-p.nz*(.35+r*.6);
   if(occ.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br+r))continue;drift(x,Hb,z,r,i)}}
 {const cum=sp82Arc(O);let next=0;for(let i=0;i<NO;i++){if(fo(i)<1||cum[i]<next)continue;const p=O[i];next=cum[i]+2.6+hash(i,3,912)*3;const r=.55+hash(i,4,912)*.55,x=p.x+p.nx*(.55+r*.5),z=p.z+p.nz*(.55+r*.5),gy=hAt(X+x,Z+z);if(gy<.9)continue;drift(x,gy,z,r,i+500)}}
 /* 언 웅덩이(분지 서쪽, 지나갈 수 있음) */
 {const px=-7.4,pz=1.7;snow.push(pt(cyl(1.22,1.22,.05,18),0xb9dbe8,[px,Hb+.02,pz],[0,.3,0],[1.3,1,.85]),pt(cyl(.9,.9,.055,16),0xd7edf5,[px+.25,Hb+.025,pz-.1],[0,.6,0],[1.2,1,.7]),pt(cyl(.32,.32,.06,10),0xf0f8fb,[px-.55,Hb+.03,pz+.2],[0,0,0],[1.4,1,.6]))}
 const g1=mg(ice);plAdd(g1,X,0,Z);const g2=mg(snow);lkSmooth(g2,50);plAdd(g2,X,0,Z);
 /* 눈사람: 경사로 아래 길 북쪽(설치 금지 원 안) */
 if(GEO.dc_snowman){const sx=-23.5,sz=13.0;plAdd(GEO.dc_snowman,X+sx,hAt(X+sx,Z+sz)-.04,Z+sz,.5);addStruct({t:PLB(.42,.42),x:X+sx,z:Z+sz,r:0,hp:1e9})}
 I89.icicles=ni;I89.drifts=nd}
/* 분지 바닥·경사로 아래 길: 밟힌 눈(흙이 군데군데 비침) — winter.js가 땅을 하얗게 칠한 뒤 */
function w89Ground(){const S=SPSUP,c=new THREE.Color(),dirt=new THREE.Color(0x8f7d63).convertSRGBToLinear();let nv=0;
 for(const t of tchunks){if(Math.abs(t.cx-S.x)>S.AX+40||Math.abs(t.cz-S.z)>S.AZ+40)continue;const g=t.m.geometry,P=g.attributes.position.array,L=g.attributes.color.array;let ch=0;
  for(let k=0;k<P.length;k+=3){const x=P[k],h=P[k+1],z=P[k+2];if(h<.5)continue;const ex=x-S.x,ez=z-S.z;if(Math.abs(ex)>S.AX+22||Math.abs(ez)>S.AZ+24)continue;
   const bi=spIn(x,z),wn=typeof plWornAt==='function'?plWornAt(x,z):0,kb=bi<.5?1-sm(-.6,.5,bi):0,k2=Math.max(kb*.9,wn*.85);if(k2<=0)continue;
   const n=noise(x*.4,z*.4,971),n2=noise(x*.13+5,z*.13,972);c.copy(WNTC.shade).multiplyScalar(.88).lerp(dirt,.28+sm(.42,.8,n2)*.3+sm(.62,.9,n)*.1);
   L[k]=lerp(L[k],c.r,k2);L[k+1]=lerp(L[k+1],c.g,k2);L[k+2]=lerp(L[k+2],c.b,k2);ch=1;nv++}
  if(ch)g.attributes.color.needsUpdate=true}I89.ground=nv}
{const _bt=buildTerrain;buildTerrain=function(){const r=_bt.apply(this,arguments);try{w89Ground()}catch(e){console.warn('89 땅',e)}return r}}
{const _pc=plCrater;plCrater=function(){
  const keep={},F={t:sp82Tuft,f:sp82Flower},gk={};for(const k in W89C){keep[k]=SP82C[k];SP82C[k]=W89C[k]}
  sp82Tuft=w89Tuft;sp82Flower=w89Flower;
  for(const k of['tree_single_A','tree_single_B','bush'])if(GEO[k]&&typeof wntGeo==='function'){gk[k]=GEO[k];GEO[k]=GEO[k+'_w']||(GEO[k+'_w']=wntGeo(GEO[k]))}
  const n0=scene.children.length;
  try{_pc.apply(this,arguments)}finally{for(const k in keep)SP82C[k]=keep[k];sp82Tuft=F.t;sp82Flower=F.f;for(const k in gk)GEO[k]=gk[k]}
  /* 새로 놓인 메시: 테두리·경사로는 눈, 나머지(절벽·돌·통나무·감시탑·천막·소품)는 위를 보는 면에 살짝 눈(구조물·빛·글자는 빼요) */
  const sm89=new Set(structs.map(s=>s.m)),kids=scene.children.slice(n0);let nw=0;
  for(const o of kids){if(sm89.has(o))continue;o.traverse(m=>{if(!m.isMesh||!m.geometry||!m.geometry.attributes.color||m.geometry===GEO.nil||m.geometry.attributes.position.count<3)return;
    if(m.material===TERR)return w89TerrSnow(m);if(m.material.map||m.material===LKGLOW||m.material.transparent)return;m.geometry=w89Dust(m.geometry);nw++})}
  I89.snowed=nw;try{w89Extras()}catch(e){console.error('겨울 특수 보급지 꾸밈',e)}I89.crater=1}}

