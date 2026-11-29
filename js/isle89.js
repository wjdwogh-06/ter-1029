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

/* ---------- ③ 난파선 ---------- */
/* 배 틀(뱃머리 −x, 고물 +x, 갑판 y=0, 카메라 쪽 +z) → 앞뒤로 th만큼 기울고(뱃머리가 물에) 옆으로 ph만큼 기울어요(+z 쪽이 낮게).
   90차(기획자 11-29 10:29: '내가 점 찍은 곳으로, 사이즈 더 크게'): 자리 (874,776), 길이·폭 K=1.55배(약 47×13m).
   난간·선실·통 같은 높이는 사람 크기 그대로, 돛대만 더 높게(큰돛대 14.5m) + 고물 선실 위 뒷돛대. 앞뒤 기울기는 7° → 5°(물 위 갑판이 30m). */
const WR89={x:874,z:776,r:.16,K:1.55,th:5*Math.PI/180,ph:3*Math.PI/180,h0:.6,R:25};
WR89.B=4.3*WR89.K;WR89.L=15*WR89.K;WR89.gap=[-2.1*WR89.K,2.1*WR89.K];WR89.hole=[-3*WR89.K,2.25*WR89.K];
WR89.ct=Math.cos(WR89.th);WR89.st=Math.sin(WR89.th);WR89.cp=Math.cos(WR89.ph);WR89.sp=Math.sin(WR89.ph);WR89.tt=Math.tan(WR89.th);WR89.tp=Math.tan(WR89.ph)/WR89.ct;
const wr89W=x=>{const u=x/WR89.K;return(u<-15?0:u<-3?4.3*Math.sqrt(Math.max(0,1-((u+3)/12)**2)):u<6?4.3:u<=15?4.3-(u-6)/9*.9:0)*WR89.K};   /* 갑판 반폭 */
const wr89D=x=>Math.max(3.1,3.55+WR89.h0+WR89.tt*x);   /* 갑판에서 용골까지(용골이 늘 바닥까지 닿게) */
/* 고물 선실 */
const WR89C={x0:13.25,x1:21.5,hz:4.0,H:2.7,rise:.85};
/* 막힌 것(배 틀): 동그라미 [x,z,r], 네모 [x,z,hx,hz,1], 막대 [x1,z1,x2,z2,r,2] */
const WR89OB=[[-11.6,0,.45],[1.55,0,.5],[11.5,0,.42],[-4.96,0,1.95,1.8,1],[(WR89C.x0+WR89C.x1)/2,0,(WR89C.x1-WR89C.x0)/2+.1,WR89C.hz+.1,1],
 [6.55,3.95,.95],[7.5,4.65,.62],[-.55,-4.25,.95],[.7,-4.2,.7],[9.9,-2.35,.62,.55,1],[-5.55,4.4,.95,.8,1],[2.6,-2.3,10.2,-4.7,.32,2]];
function wr89Hit(xs,zs){for(const o of WR89OB){if(o[5]===2){const ex=o[2]-o[0],ez=o[3]-o[1],t=clamp(((xs-o[0])*ex+(zs-o[1])*ez)/(ex*ex+ez*ez),0,1);if(Math.hypot(xs-o[0]-ex*t,zs-o[1]-ez*t)<o[4])return 1}
  else if(o[4]===1){if(Math.abs(xs-o[0])<o[2]&&Math.abs(zs-o[1])<o[3])return 1}else if((xs-o[0])**2+(zs-o[1])**2<o[2]*o[2])return 1}return 0}
/* 걷는 높이(구조물 기준 로컬 x,z → 세상 높이). 난간은 벽, 물에 잠긴 난간·카메라 쪽 부서진 틈은 지나가요 */
function wr89Walk(lx,lz){const L=WR89.L,zs=lz/WR89.cp,xs=(lx-zs*WR89.sp*WR89.st)/WR89.ct;if(xs<-L-.3||xs>L+.15)return null;const w=wr89W(xs);if(w<=.05||Math.abs(zs)>w)return null;
 const y=WR89.h0+WR89.tt*lx-WR89.tp*lz;
 if(Math.abs(zs)>w-.34||xs>L-.38){const top=y+.97;if(top<-.08)return y;if(zs>0&&xs>WR89.gap[0]&&xs<WR89.gap[1])return y;return top<.3?top:PRW}
 return wr89Hit(xs,zs)?PRW:y}
DECO.wr89={g:'wr89',s:1,bx:WR89.L+.8,bz:WR89.B+.5,pass:1,flat:1,hp:1e9,n:'난파선'};
if(typeof PRF!=='undefined')PRF.wr89={R:WR89.R,f:wr89Walk};
if(typeof PLACES!=='undefined')PLACES.push({k:'wreck',n:'난파선',x:WR89.x,z:WR89.z,c:'#9c6b3f'});
if(typeof NOB_N!=='undefined')NOB_N.wr89='난파선';
const WRC={hull:[0x8a5a36,0x7b4f30,0x936040],hullL:0x6a4228,paint:[0x4f8f8f,0x478686],wale:0x3f2b20,deck:[0xc29463,0xb3845a,0xbb8d5e,0xa97c52],gapD:0x3a2a20,railI:0xa8794c,cap:0xd2a676,
 dark:0x1f1610,rib:0x6e4a2f,mast:0x8c6440,mastD:0x5e4129,cab:0xa7774b,cabD:0x8a5f3a,roof:0x5a4033,trim:0xe9dcc0,iron:0x4a4f57,rust:0x8e5a36,brass:0xc9a24a,glass:0x2f3d4a,
 rope:0xc9b38a,sail:0xeee3c8,sail2:0xd9c9a3,sail3:0xb9a27c,algae:0x5f7a46,barn:0xd8d4c8,red:0xd9503f,white:0xf4efe6};
/* 배 몸통·갑판·난간(PLGeo) */
function wr89Hull(){const g=new PLGeo(),W=WRC,c=(h,k=1)=>plCol(h,k),L=WR89.L,H0=WR89.hole[0],H1=WR89.hole[1],G1=H1;
 /* 몸통 마디: 약 0.97m마다 + 틈·구멍 끝은 꼭 마디에 */
 const SPX=[-G1,H0,G1];let XS=[];for(let k=0;k<=48;k++){const v=-L+2*L*k/48;if(SPX.every(q=>Math.abs(q-v)>.25))XS.push(v)}XS.push(...SPX);XS.sort((a,b)=>a-b);
 const Q=[0,.05,.12,.2,.3,.41,.53,.65,.77,.88,1],fz=q=>1.012*Math.pow(Math.max(0,1-Math.pow(q,2.6)),.55);
 const inHole=(x,y)=>x>H0-.01&&x<H1+.01&&y<-.08&&y>-1.35,inGap=(xa,xb)=>xa>=-G1-.01&&xb<=G1+.01;
 const prof=(x,s)=>{const w=wr89W(x),D=wr89D(x),P=[[s*w,.97],[s*w,.5],[s*w*1.012,0]];for(let k=1;k<Q.length;k++)P.push([s*w*fz(Q[k]),-D*Q[k]]);return P};
 for(let i=0;i<XS.length-1;i++){const xa=XS[i],xb=XS[i+1];for(const s of[1,-1]){const A=prof(xa,s),B=prof(xb,s);
   for(let k=0;k<A.length-1;k++){const ya=(A[k][1]+A[k+1][1])/2;if(s>0&&k<2&&inGap(xa,xb))continue;if(s>0&&k>=2&&inHole((xa+xb)/2,ya))continue;
    const h=hash(i,k,931),col=k===0?c(W.wale):k===1?c(W.paint[i%2],.95+h*.1):c(k>6?W.hullL:W.hull[(k+(h>.7?1:0))%3],(k%2?.94:1.04)*(.95+h*.08));
    g.quad([xa,A[k][1],A[k][0]],[xb,B[k][1],B[k][0]],[xb,B[k+1][1],B[k+1][0]],[xa,A[k+1][1],A[k+1][0]],col,col,col,col,[0,(A[k][1]>0?.2:-.15),s])}
   /* 안쪽 난간 면 + 위 갓 */
   if(s>0&&inGap(xa,xb))continue;const wa=wr89W(xa),wb=wr89W(xb);if(wa<.4&&wb<.4)continue;const ia=s*Math.max(0,wa-.32),ib=s*Math.max(0,wb-.32),ci=c(W.railI,.92+hash(i,s,932)*.1),cc=c(W.cap);
   g.quad([xa,0,ia],[xb,0,ib],[xb,.97,ib],[xa,.97,ia],ci,ci,ci,ci,[0,0,-s]);g.quad([xa,.99,ia],[xb,.99,ib],[xb,.99,s*wb],[xa,.99,s*wa],cc,cc,cc,cc,[0,1,0])}
  /* 갑판 널(빠진 널은 어둡게) */
  const wa=Math.max(0,wr89W(xa)-.32),wb=Math.max(0,wr89W(xb)-.32),NB=22;
  for(let b=0;b<NB;b++){const t0=-1+2*b/NB,t1=-1+2*(b+1)/NB,miss=hash(i,b,933)>.978&&xa>-18,y=miss?-.07:.005,col=miss?c(W.gapD):c(W.deck[(b+(hash(i>>1,b,934)>.6?1:0))%4],.93+hash(i,b,935)*.12);
   g.quad([xa,y,wa*t0],[xb,y,wb*t0],[xb,y,wb*t1],[xa,y,wa*t1],col,col,col,col,[0,1,0])}}
 /* 고물판(바깥) + 안쪽 벽 */
 {const x=L,A=prof(x,1),B=prof(x,-1);for(let k=0;k<A.length-1;k++){const col=c(k===0?W.wale:k===1?W.paint[0]:W.hull[k%3],.9);g.quad([x,A[k][1],A[k][0]],[x,A[k+1][1],A[k+1][0]],[x,B[k+1][1],B[k+1][0]],[x,B[k][1],B[k][0]],col,col,col,col,[1,0,0])}
  const xi=L-.32,wi=wr89W(xi)-.32,ci=c(W.railI);g.quad([xi,0,-wi],[xi,.97,-wi],[xi,.97,wi],[xi,0,wi],ci,ci,ci,ci,[-1,0,0])}
 /* 옆구리 구멍 안: 어두운 속 */
 {const cd=c(W.dark),zA=wr89W(0)-.5;g.quad([H0,-1.35,zA],[H1,-1.35,zA],[H1,-.08,zA],[H0,-.08,zA],cd,cd,cd,cd,[0,0,1])}
 return g.build()}
function wr89Props(){const p=[],W=WRC,L=(a,b,r,col)=>sp82Log(p,a,b,r,col),Rb=(w,h,d,col,pos,rot)=>p.push(pt(lkRb(w,h,d,.04,.03),col,pos,rot)),LL=WR89.L;
 /* 뱃머리 기둥 + 기움 돛대 + 줄 */
 L([-LL-.08,-3.1,0],[-LL-.6,1.15,0],.26,W.wale);L([-LL+.15,.85,0],[-32,5.4,0],.2,W.mast);L([-31.7,5.3,0],[-11.8,3.2,0],.03,W.rope);L([-28,3.75,0],[-LL-.3,-.4,0],.025,W.rope);
 /* 앞돛대: 부러진 밑동 + 쓰러진 윗부분(−z 쪽 물로) */
 p.push(pt(cyl(.27,.34,3.3,9),W.mast,[-11.6,1.65,0]),pt(cyl(.34,.38,.2,9),W.mastD,[-11.6,.1,0]));
 for(let k=0;k<5;k++){const a=k*1.25,h=.25+hash(k,1,941)*.35;p.push(pt(cone(.09,h,4),W.mast,[-11.6+Math.cos(a)*.16,3.3+h/2,Math.sin(a)*.16],[Math.sin(a)*.3,0,-Math.cos(a)*.3]))}
 L([-11.8,3.0,-.47],[-17.7,-1.1,-11.8],.24,W.mast);L([-13.9,1.6,-4.6],[-12.7,1.4,-7.4],.1,W.mastD);L([-11.6,3.1,0],[-10.1,.98,-6.0],.03,W.rope);
 /* 큰돛대(14.5m) + 망대 + 활대 + 밧줄 */
 p.push(pt(cyl(.3,.42,14.5,10),W.mast,[1.55,7.25,0]),pt(cyl(.46,.5,.24,10),W.mastD,[1.55,.12,0]),pt(cyl(.15,.15,.3,8),W.mastD,[1.55,14.65,0]));
 p.push(pt(cyl(1.05,.92,.6,12),W.mastD,[1.55,11.9,0]),pt(cyl(1.08,1.08,.08,12),W.cap,[1.55,12.22,0]),pt(cyl(.95,.95,.06,12),W.mast,[1.55,11.6,0]));
 L([1.8,10.9,0],[8.8,10.1,0],.15,W.mast);L([8.7,10.15,0],[9.7,6.8,.3],.12,W.mast);   /* 부러져 처진 위 활대 */
 for(const s of[1,-1])for(const x of[-1.2,1.55,4.3])L([1.55,10.6,0],[x,.98,s*(wr89W(x)-.06)],.03,W.rope);
 L([1.55,11.5,0],[-11.5,3.2,0],.035,W.rope);L([8.75,10.05,0],[8.4,4.8,.6],.025,W.rope);L([1.55,13.8,0],[-31.2,5.2,0],.025,W.rope);
 /* 쓰러진 아래 활대(갑판 위, −z 난간 쪽) */
 L([2.6,.26,-2.3],[10.2,.36,-4.7],.2,W.mast);p.push(pt(cyl(.22,.22,.14,8),W.mastD,[2.0,.6,-.31],[Math.PI/2,0,0]));
 /* 승강구: 테두리 + 어두운 짐칸 + 부서진 덮개 널 + 안에 상자 */
 {const x=-4.96,hx=1.95,hz=1.8;Rb(hx*2,.35,.16,W.cabD,[x,.17,hz]);Rb(hx*2,.35,.16,W.cabD,[x,.17,-hz]);Rb(.16,.35,hz*2,W.cabD,[x-hx,.17,0]);Rb(.16,.35,hz*2,W.cabD,[x+hx,.17,0]);
  p.push(pt(box(hx*2-.16,.02,hz*2-.16),W.dark,[x,.06,0]));Rb(3.5,.07,.46,W.deck[1],[x-.1,.4,-.8],[0,.12,.08]);Rb(2.1,.07,.44,W.deck[3],[x+.8,.3,.65],[.5,-.2,.25]);Rb(.8,.7,.8,W.cab,[x-.7,-.05,.7],[0,.3,0]);Rb(.7,.6,.7,W.cabD,[x+.9,-.1,-.6],[0,-.4,0])}
 /* 조타륜 */
 {const x=11.5;Rb(.34,.95,.34,W.cabD,[x,.47,0]);p.push(pt(new THREE.TorusGeometry(.6,.055,6,20),W.mastD,[x-.25,1.18,0],[0,Math.PI/2,0]),pt(cyl(.11,.11,.2,8),W.brass,[x-.25,1.18,0],[0,0,Math.PI/2]));
  for(let k=0;k<8;k++){const a=k*Math.PI/4;p.push(pt(cyl(.026,.026,1.46,4),W.mast,[x-.25,1.18,0],[a,0,0]))}}
 /* 고물 선실(더 크게: 약 8.3×8m, 높이 2.7) */
 {const {x0,x1,hz,H,rise}=WR89C,cx=(x0+x1)/2;Rb(x1-x0,H,hz*2,W.cab,[cx,H/2,0]);
  for(let y=.32;y<H-.1;y+=.36){p.push(pt(box(x1-x0-.06,.03,.02),W.cabD,[cx,y,hz+.005]),pt(box(.02,.03,hz*2-.06),W.cabD,[x0-.005,y,0]))}
  for(const z of[hz,-hz])for(const x of[x0,x1])p.push(pt(box(.2,H+.04,.2),W.cabD,[x,H/2,z]));
  Rb(.08,1.75,1.0,W.wale,[x0-.04,.89,-.93]);Rb(.06,1.82,1.1,W.trim,[x0-.03,.91,-.93]);Rb(.07,1.7,.94,W.dark,[x0-.09,.85,-.88],[0,-.35,0]);   /* 열린 문(뱃머리 쪽) */
  for(const z of[2.3,-2.95]){p.push(pt(box(.07,.82,.92),W.trim,[x0-.04,1.62,z]),pt(box(.05,.66,.76),W.glass,[x0-.06,1.62,z]),pt(box(.08,.06,.8),W.trim,[x0-.07,1.62,z]),pt(box(.08,.66,.06),W.trim,[x0-.07,1.62,z]))}   /* 앞 창 둘 */
  for(const x of[14.9,19.9]){p.push(pt(new THREE.TorusGeometry(.27,.055,6,14),W.brass,[x,1.55,hz+.04]),pt(cyl(.22,.22,.03,12),W.glass,[x,1.55,hz+.02],[Math.PI/2,0,0]))}
  /* 지붕: 널 띠(카메라 쪽 두 장 빠짐) + 처마 + 박공 널 + 속 + 굽은 연통 */
  for(const s of[1,-1])for(let k=0;k<6;k++){if(s>0&&(k===2||k===3))continue;const z0=s*(hz+.15)*(1-k/6),z1=s*(hz+.15)*(1-(k+1)/6),y0=H+rise*k/6,y1=H+rise*(k+1)/6,zm=(z0+z1)/2,ym=(y0+y1)/2,ang=Math.atan2(y1-y0,Math.abs(z1-z0));
   Rb(x1-x0+.4,.09,Math.hypot(z1-z0,y1-y0)+.03,k%2?W.roof:0x664a3a,[cx+(hash(k,s,942)-.5)*.06,ym+.04,zm],[s*ang,0,0])}
  for(const x of[x0-.02,x1+.02])for(let k=0;k<4;k++){const w=2*(hz+.1)*(1-(k+.6)/4.4);p.push(pt(box(.06,rise/4+.01,w),k%2?W.cabD:W.cab,[x,H+(k+.5)*rise/4,0]))}
  p.push(pt(box(x1-x0-.1,.04,1.55),W.dark,[cx,H+.02,hz*.53]));Rb(1.9,.08,.3,0x664a3a,[cx+.6,H+.06,hz*.46],[.5,.3,.2]);
  for(const s of[1,-1])p.push(pt(box(x1-x0+.44,.06,.08),W.trim,[cx,H+.01,s*(hz+.16)]));
  p.push(pt(cyl(.14,.14,1.1,8),W.rust,[19.6,H+1.0,-1.4]),pt(cyl(.14,.14,.6,8),W.iron,[19.9,H+1.68,-1.4],[0,0,-.9]));
  /* 구명환 */
  {const x=17.4,y=1.4,z=hz+.08;p.push(pt(new THREE.TorusGeometry(.34,.09,7,18),W.red,[x,y,z]));for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;p.push(pt(cyl(.11,.11,.12,6),W.white,[x+Math.cos(a)*.34,y+Math.sin(a)*.34,z],[0,0,a]))}}
  /* 초롱 걸이 */
  p.push(pt(box(.06,.06,.6),W.iron,[x0-.02,2.3,hz-.05]),pt(box(.04,.3,.04),W.iron,[x0-.02,2.13,hz+.25]));
  /* 뒷돛대(선실 지붕 위) + 활대에 감긴 돛 */
  {const x=18.6,y0=H+rise-.1;p.push(pt(cyl(.2,.27,7.4,9),W.mast,[x,y0+3.7,0]),pt(cyl(.3,.32,.2,9),W.mastD,[x,y0+.1,0]),pt(cyl(.11,.11,.24,8),W.mastD,[x,y0+7.5,0]));
   L([x,y0+5.6,-3.3],[x,y0+5.75,3.3],.11,W.mast);L([x+.05,y0+5.35,-3.0],[x+.05,y0+5.5,3.0],.24,W.sail2);
   for(const s of[1,-1])L([x,y0+6.6,0],[x0+.6,H+.1,s*(hz+.12)],.025,W.rope);L([x,y0+6.8,0],[LL-.2,.98,0],.025,W.rope)}}
 /* 통·상자·밧줄 */
 const barrel=(x,y,z,rot)=>{p.push(pt(cyl(.36,.36,.9,10),0x9a6a3e,[x,y,z],rot),pt(cyl(.38,.38,.06,10),W.iron,[x,y,z],rot));const r=rot||[0,0,0];for(const d of[-.32,.32]){const o=new THREE.Vector3(0,d,0).applyEuler(new THREE.Euler(r[0],r[1],r[2]));p.push(pt(cyl(.38,.38,.05,10),W.iron,[x+o.x,y+o.y,z+o.z],rot))}};
 {const cx=6.8,cz=4.3;barrel(cx-.55,.45,cz-.55);barrel(cx+.2,.45,cz-.05);barrel(cx-.35,.45,cz+.35);barrel(cx+.85,.37,cz+.45,[Math.PI/2,0,.5]);barrel(cx-.15,1.35,cz-.05)}
 {const cx=-.8,cz=-4.3;barrel(cx-.5,.45,cz);barrel(cx+.3,.45,cz+.4);barrel(cx+.25,.45,cz-.45);barrel(cx+1.25,.37,cz+.05,[Math.PI/2,0,-.4]);barrel(cx-.1,1.35,cz+.15)}
 Rb(.75,.65,.7,W.cab,[9.9,.33,-2.3],[0,.2,0]);Rb(.62,.55,.6,W.cabD,[10.0,.93,-2.4],[0,-.3,0]);Rb(.04,.66,.72,W.rope,[9.55,.33,-2.22],[0,.2,0]);
 Rb(.85,.72,.8,W.cab,[-5.9,.36,4.15],[0,.15,0]);Rb(.8,.7,.75,W.cabD,[-5.05,.35,4.65],[0,-.25,0]);Rb(.64,.56,.6,W.cab,[-5.5,1.0,4.35],[0,.5,0]);Rb(.04,.73,.82,W.rope,[-6.3,.36,4.1],[0,.15,0]);
 for(const [x,z,s] of[[8.7,1.5,1],[-2.8,-2.3,.85],[16.6,-5.0,.7]]){p.push(pt(new THREE.TorusGeometry(.3*s,.07*s,5,14),W.rope,[x,.07,z],[Math.PI/2,0,0]),pt(new THREE.TorusGeometry(.17*s,.06*s,5,12),W.rope,[x,.15,z],[Math.PI/2,0,0]))}
 Rb(1.4,.07,.3,W.deck[2],[-1.24,.06,1.86],[0,.6,0]);Rb(1.1,.07,.28,W.deck[0],[4.0,.06,2.95],[0,-.4,.05]);Rb(1.3,.07,.3,W.deck[3],[13.2,.06,-5.2],[0,.9,0]);
 /* 부서진 난간 끝(카메라 쪽 틈 양옆)과 구멍 둘레 부서진 널·늑골 */
 for(const x of[-WR89.hole[1],WR89.hole[1]]){const w=wr89W(x),s=Math.sign(x);Rb(.16,.95,.3,W.paint[0],[x,.48,w-.15]);Rb(.5,.08,.12,W.paint[1],[x-s*.18,.7,w+.02],[0,s*.5,s*.35]);Rb(.46,.08,.11,W.hull[0],[x-s*.22,.2,w+.03],[0,s*.3,-s*.4])}
 {const w=wr89W(0);for(const x of[-3.9,-2.3,-.7,.9,2.5]){p.push(pt(box(.22,1.4,.24),W.rib,[x,-.7,w-.3]))}
  for(let k=0;k<11;k++){const x=WR89.hole[0]+k*.8,top=hash(k,1,943)>.5,y=top?-.1-hash(k,2,943)*.16:-1.32+hash(k,3,943)*.16;Rb(.6,.13,.1,W.hull[k%3],[x,y,w+.03],[0,(hash(k,4,943)-.5)*.6,(hash(k,5,943)-.5)*.9])}}
 /* 닻(카메라 쪽 뱃머리): 닻걸이 + 사슬 + 닻 */
 {const x=-16.1,w=wr89W(x);Rb(.9,.18,.18,W.wale,[x,.75,w+.3],[0,Math.PI/2,0]);for(let k=0;k<7;k++)p.push(pt(new THREE.TorusGeometry(.07,.025,4,8),W.iron,[x,.62-k*.17,w+.66],[0,k%2?Math.PI/2:0,0]));
  const ay=-.95,az=w+.7;p.push(pt(box(.12,1.4,.12),W.iron,[x,ay,az]),pt(box(.95,.1,.1),W.iron,[x,ay+.6,az]),pt(new THREE.TorusGeometry(.1,.03,5,10),W.rust,[x,ay+.78,az]));for(const s of[1,-1])p.push(pt(box(.1,.6,.12),W.iron,[x+s*.25,ay-.5,az],[0,0,s*.75]),pt(cone(.09,.22,4),W.rust,[x+s*.47,ay-.26,az],[0,0,-s*.4]))}
 /* 물높이 둘레 따개비·해초 덩이(카메라 쪽) */
 for(let k=0;k<28;k++){const x=-12.4+k*1.3+hash(k,1,944)*.6;if(x>21.7)break;const w=wr89W(x)*1.01,y=-.35+hash(k,2,944)*.5;p.push(pt(new THREE.IcosahedronGeometry(.07+hash(k,3,944)*.08,0),hash(k,4,944)>.5?W.barn:W.algae,[x,y,w+.02],[0,k,0],[1,.7,.6]))}
 return p}
/* 찢어진 돛(돛대 ↔ 처진 활대 사이, 카메라 쪽으로 펼쳐짐, 구멍·찢어진 아랫단) */
function wr89SailGeo(){const g=new PLGeo(),NU=12,NV=10,W=WRC;const top=u=>u<.82?[1.94+u/.82*6.74,10.8-u/.82*.67]:[8.68+(u-.82)/.18*.93,10.13-(u-.82)/.18*3.2],bot=u=>[1.94+u*5.9,2.5+u*1.5+Math.sin(u*9)*.2];
 const P=(i,j)=>{const u=i/NU,v=j/NV,a=top(u),b=bot(u),x=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v,z=.25+.8*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+(hash(i,j,951)-.5)*.1;return[x,y,z]};
 const HOLE=new Set(['8,4','4,6']);for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const h=hash(i,j,952);if(HOLE.has(i+','+j))continue;if(j===NV-1&&hash(i,9,953)>.45)continue;if(j===NV-2&&i>7&&hash(i,8,953)>.6)continue;
   const nn=noise(i*.38+3,j*.38,955),col=plCol(j>=NV-2&&nn>.55?W.sail3:nn>.68?W.sail2:W.sail,.95+hash(i,j,954)*.05);g.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),col,col,col,col,[0,0,1])}
 /* 큰돛대 꼭대기 찢어진 깃발 */
 {const c=plCol(0xb8493c);g.tri([1.55,14.5,0],[1.55,13.95,0],[3.3,14.15,.2],c,c,c,[0,0,1]);g.tri([1.55,13.95,0],[2.8,13.82,.12],[3.3,14.15,.2],c,c,c,[0,0,1])}
 return g.build()}
/* 배 틀 → 기울인 모양, 물높이 둘레는 해초 빛, 물속은 어둡게 */
function wr89M(){return new THREE.Matrix4().makeTranslation(0,WR89.h0,0).multiply(new THREE.Matrix4().makeRotationZ(WR89.th)).multiply(new THREE.Matrix4().makeRotationX(WR89.ph))}
function wr89Tilt(g,tint){g.applyMatrix4(wr89M());
 if(tint){const P=g.attributes.position,C=g.attributes.color,al=new THREE.Color(WRC.algae).convertSRGBToLinear();for(let i=0;i<P.count;i++){const y=P.getY(i);if(y>.08)continue;let r=C.getX(i),gg=C.getY(i),b=C.getZ(i);
   if(y>-.62){const k=.55*(1-sm(.3,1,Math.abs(y+.25)/.37));r=lerp(r,al.r,k);gg=lerp(gg,al.g,k);b=lerp(b,al.b,k)}const d=lerp(1,.5,sm(-.3,-2.6,y));C.setXYZ(i,r*d,gg*d*1.02,b*d*1.06)}C.needsUpdate=true}
 g.computeBoundingSphere();return g}
function wr89Geo(){if(GEO.wr89)return;const hull=wr89Hull(),props=mg(wr89Props());lkSmooth(props,40);GEO.wr89=wr89Tilt(mg([hull,props]),1);lkSmooth(GEO.wr89,30);GEO.wr89_sail=wr89Tilt(wr89SailGeo(),0)}
/* 물 위 잔해(널·통·상자, 천천히 출렁): 배 틀 [x,z,종류,돌림] */
const WR89DEB=[[-28.7,8.7,'pl',.4],[-18.6,11.5,'br',1.6],[-7,12.2,'pl',2.2],[5.4,11.2,'cr',.6],[14,11.6,'pl',-.8],[-32.5,-3.9,'pl',1.1],[26,7.1,'br',.3],[-24.8,-11.2,'cr',2.5],[20,-10.5,'pl',1.3],[-12,-12.4,'br',.9]];
/* 뱃머리 앞 암초(배를 걸리게 한 바위): 배 틀 [x,z,r] */
const WR89ROCK=[[-28.8,-2.9,1.9],[-26.5,4.65,1.3],[-20.8,-9.5,1.1]];
function wr89L2W(xs,zs){const c=Math.cos(WR89.r),s=Math.sin(WR89.r);return[WR89.x+xs*c+zs*s,WR89.z-xs*s+zs*c]}
function wr89Build(){wr89Geo();const S={t:'wr89',x:WR89.x,z:WR89.z,r:WR89.r,hp:1e9};addStruct(S);I89.s=S;
 const sail=mesh(GEO.wr89_sail,PLM2());S.m.add(sail);S.m.userData.layoutName='난파선';
 /* 초롱(밤에 빛남) */
 {const lp=new THREE.Vector3(WR89C.x0-.03,1.95,WR89C.hz+.25).applyMatrix4(wr89M());
  const lan=mesh(mg([pt(lkRb(.28,.36,.28,.05,.03),0xffd58a,[0,0,0])]),LKGLOW);lan.position.copy(lp);S.m.add(lan);const gl=glow(0xffc46a,5,.75);gl.position.copy(lp);gl.visible=false;S.m.add(gl);if(typeof PLAMPS!=='undefined')PLAMPS.push(gl)}
 /* 암초 */
 {const q=[],RK=[0x7d7a86,0x8b8794,0x6f6c79];WR89ROCK.forEach(([x,z,r],i)=>{const [wx,wz]=wr89L2W(x,z);const dx=wx-WR89.x,dz=wz-WR89.z;q.push(lkBoulder(r*1.5,0x4f5a46,i*5+1,[dx,-1.6,dz],.8),lkBoulder(r,RK[i%3],i*5+2,[dx,-.25,dz],.85),lkBoulder(r*.55,RK[(i+1)%3],i*5+3,[dx+r*.5,.15,dz-r*.3],.8));
   q.push(pt(new THREE.IcosahedronGeometry(r*1.05,1),WRC.algae,[dx,-.25,dz],[0,i,0],[1,.22,1]));addStruct({t:PLB(r*.85,r*.85),x:wx,z:wz,r:0,hp:1e9})});
  const g=mg(q);lkSmooth(g,60);plAdd(g,WR89.x,0,WR89.z)}
 /* 잔해 */
 I89.deb=[];for(const [x,z,k,ry] of WR89DEB){const [wx,wz]=wr89L2W(x,z);const g=k==='pl'?mg([pt(lkRb(1.7,.09,.34,.04,.03),WRC.deck[1],[0,0,0]),pt(lkRb(1.1,.09,.3,.04,.03),WRC.deck[3],[.2,.03,.36],[0,.3,0])]):k==='br'?mg([pt(cyl(.36,.36,.9,10),0x9a6a3e,[0,0,0],[Math.PI/2,0,0]),pt(cyl(.38,.38,.06,10),WRC.iron,[0,0,.32],[Math.PI/2,0,0]),pt(cyl(.38,.38,.06,10),WRC.iron,[0,0,-.32],[Math.PI/2,0,0])]):mg([pt(lkRb(.75,.65,.7,.04,.03),WRC.cab,[0,0,0])]);
  const m=plAdd(g,wx,-.12,wz,ry);m.userData.layoutName='난파선 잔해';I89.deb.push({m,y:k==='cr'?-.18:-.12,ph:hash(x*3|0,z*3|0,961)*6})}
 I89.wreck=1}
function wr89Tick(){if(!I89.deb)return;const t=performance.now()/1000;for(const d of I89.deb){d.m.position.y=d.y+Math.sin(t*.9+d.ph)*.05;d.m.rotation.z=Math.sin(t*.7+d.ph)*.06;d.m.rotation.x=Math.cos(t*.6+d.ph)*.05}}
{const _bp=buildPlaces;buildPlaces=function(){const r=_bp.apply(this,arguments);try{wr89Build()}catch(e){console.error('난파선 만들기 실패',e)}return r}}
{const _nb=buildNoBuild;buildNoBuild=function(){_nb.apply(this,arguments);NOB.push({k:'wr89',x:WR89.x,z:WR89.z,r:WR89.L+8})}}
{const _ue=updEnv;updEnv=function(){const r=_ue.apply(this,arguments);try{wr89Tick()}catch(e){}return r}}
/* 90차: 고래가 난파선을 뚫고 지나가지 않게 둘레 40m를 길에서 빼요 */
if(typeof whGrid==='function'){const _wg=whGrid;whGrid=function(){const G=_wg.apply(this,arguments);const {C,N,ok}=G,R=WR89.L+17;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*C,z=(j+.5)*C;if(Math.hypot(x-WR89.x,z-WR89.z)<R)ok[j*N+i]=0}return G}}
