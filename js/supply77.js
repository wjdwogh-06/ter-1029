/* 77차(규칙, 기획자 11-24 20:09) — 보급 창고 키우기 · 새 보급지 5곳(특수 보급지 2곳은 크게) · 새 보급지 길
   기획자: '창고형 건물 안에 보급이 있는 곳, 그 근처 철조망 — 창고형 보급지는 그 바깥쪽 철조망을 없애 주고 크기를 그 철조망만큼 키워 줘',
           '내가 지정해 준 좌표 중에 가깝게 두 개 같이 찍힌 곳들은 특수 보급지이고 규모도 좀 크게', '메인 섬에 보급지 추가한 곳 중 길로 연결 안 된 곳은 자연스럽게 연결'.
   ① 보급 창고(supply.js 테마 7, S5·S10·S13): 둘레 철조망 없음 → 창고가 예전 울타리 크기(반폭 약 7.7~8.6 × 7.2~8.0m) 그대로.
      벽·지붕을 새로 그려요(sx77WhGeo). 안: 뒤 선반 줄·옆 선반·가운데 화물 팔레트·지게차·드럼통·노란 통로 줄, 상자는 4곳 중 2~4곳.
      들어가면 지붕이 사라지고 카메라 쪽을 보는 벽(문 쪽이든 옆이든)은 반투명(16%). 문은 예전처럼 길 쪽.
   ② 새 보급지(core.js SUPPLY_SITES 14~18): 14·15·16은 보통 보급지(테마: 컨테이너 야적장·낙하 지점·버려진 트럭),
      17·18은 특수 보급지(core.js SUP_SPECIAL: 30 × 22m 쇠 울타리, 정면 +z 문 하나 + 초소·차단기, 특수 보급 상자 6개씩 = places.js 물개섬과 같은 SPLOOT·5일).
      17 = 헬기 착륙장(가운데 착륙장·낙하산·바람자루·연료 탱크), 18 = 무기고(컨테이너 셋·모래주머니 진지·트럭·무전 천막·안테나).
   ③ 길: 14·15를 본섬 길에 이어요(SX77_ROADS, tools/road_route77.py로 찾은 것). 보급 창고 문 안으로 들어가던 길 끝은 문 앞에서 끝나요.
   ④ 15번 자리가 칠리 들판(62차) 안이라 칠리 들판을 가까운 빈 땅으로 옮겨요(SX77_CHILI). */

/* ---------- ② 새 보급지 테마(14~16) ---------- */
SP_THEME[14]=3;SP_THEME[15]=0;SP_THEME[16]=6;   /* 컨테이너 야적장(71차부터 안 쓰이던 테마) · 낙하 지점 · 버려진 트럭 */
for(const i in SUP_SPECIAL){const q=SUPPLY_SITES[i];if(q&&typeof PLACES!=='undefined')PLACES.push({k:'sx'+i,n:'특수 보급지',x:q[0],z:q[1],c:'#ff7a3d'})}
if(typeof NOB_N!=='undefined')NOB_N.sx77='특수 보급지';

/* ---------- ① 보급 창고 ---------- */
const sx77WhDims=i=>({hx:7.7+hash(i,3,71)*.9,hz:7.2+hash(i,5,72)*.8});   /* supply.js spFence가 정하던 울타리 크기 그대로 */
Object.assign(SPT[7],{cr:[[-3.3,-2.4,.1],[3.4,-2.2,-.15],[-3.5,1.9,.3],[3.6,2.3,-.25]],de:[],lamp:[3.7,9.8],smoke:[-3.9,9.6],sign:[5.6,10.6,-.15]});
{const _sf=spFence;spFence=function(s,T,th,m,o){if(!T||!T.wh)return _sf.apply(this,arguments);
  const D=sx77WhDims(s.i),c=Math.cos(th),sn=Math.sin(th),W=(lx,lz)=>[s.x+lx*c+lz*sn,s.z-lx*sn+lz*c];
  const posts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const [x,z]=W(a*D.hx,b*D.hz);return{x,z}});return{hx:D.hx,hz:D.hz,posts,mesh:null,cols:[],W}}}   /* 창고는 철조망 없음(설치 금지 원은 창고 네 모서리 + 3m) */
const SX77_DW=2.3;   /* 창고 문 반폭 */
const sx77Nb=HX=>Math.max(2,Math.floor((2*HX-3.8)/2.05));   /* 뒤 선반 수(양 끝 구석은 넓게 비움) */
function sx77WhGeo(HX,HZ){const C=SPWH_C,EV=3.6,RG=EV+Math.min(2.2,HZ*.28),DW=SX77_DW,DH=3.05,B=box,GL=0x34506a,G={base:[],back:[],left:[],right:[],front:[],roof:[]};
 const hb=(a,b)=>hash(a*7+3,b*13+1,77);
 /* 바닥: 두꺼운 콘크리트 판(가장자리 땅 높이 차를 가림) + 노란 통로 줄(문 → 뒤) */
 G.base.push(pt(lkRb(2*HX+.24,.8,2*HZ+.24,.05,.03),C.conc,[0,-.35,0]));
 for(const sx of[-1,1])G.base.push(pt(B(.1,.014,2*HZ-2.5),C.yel,[sx*2.55,.058,.95]));G.base.push(pt(B(5.2,.014,.1),C.yel,[0,.058,-HZ+2.2]));
 /* 벽 하나: 판 + 안팎 골 줄 + 아래 남색 띠 + 위 띠 (축 a = 'x'면 x 방향으로 긴 벽) */
 const wall=(arr,a,cx,cz,len,nIn)=>{const along=a==='x';arr.push(pt(along?B(len,EV,.14):B(.14,EV,len),C.wall,[cx,EV/2,cz]));
  for(let t=-len/2+.25;t<=len/2-.2;t+=.42)for(const o of[-.09,.09]){const x=along?cx+t:cx+o,z=along?cz+o:cz+t;arr.push(pt(along?B(.08,EV-.06,.05):B(.05,EV-.06,.08),C.rib,[x,EV/2,z]))}
  const out=-nIn*.06;arr.push(pt(along?B(len+.02,.42,.05):B(.05,.42,len+.02),C.nav,along?[cx,.21,cz+out]:[cx+out,.21,cz]),pt(along?B(len+.04,.16,.2):B(.2,.16,len+.04),C.nav,[cx,EV-.08,cz]))};
 wall(G.back,'x',0,-HZ+.07,2*HX,1);
 for(const sx of[-1,1]){const arr=sx<0?G.left:G.right;wall(arr,'z',sx*(HX-.07),0,2*HZ,-sx);
  for(const sz of[-1,1])arr.push(pt(B(.28,EV+.12,.28),C.nav,[sx*HX,(EV+.12)/2,sz*HZ]));
  for(const z of[-HZ*.55,0,HZ*.55])for(const o of[.02,-.16])arr.push(pt(B(.04,.62,1.62),0xf0ebe0,[sx*(HX+o),2.62,z]),pt(B(.05,.5,1.48),GL,[sx*(HX+o+(o>0?.03:-.03)),2.62,z]))}   /* 높은 창(안팎) */
 /* 앞벽: 문 양옆 판 + 문 위 인방 + 노랑·검정 문틀 + 말아 올린 셔터 + 문 위 등 */
 for(const sx of[-1,1]){const L=HX-DW;wall(G.front,'x',sx*(DW+L/2),HZ-.07,L,-1);for(let k=0;k<7;k++)G.front.push(pt(B(.17,.44,.18),k%2?C.dk:C.yel,[sx*(DW+.07),.22+k*.43,HZ-.02]))}
 G.front.push(pt(B(2*DW+.3,EV-DH,.14),C.wall,[0,(EV+DH)/2,HZ-.07]),pt(B(2*DW+.34,.16,.2),C.nav,[0,EV-.08,HZ-.07]),pt(B(2*DW+.3,.1,.2),C.dk,[0,DH+.02,HZ-.05]));
 {const d=cyl(.2,.2,2*DW,12);d.rotateZ(Math.PI/2);G.front.push(pt(d,0x9aa3ad,[0,DH-.2,HZ-.3]),pt(B(2*DW,.1,.05),0x7f8892,[0,DH-.42,HZ-.26]))}
 G.front.push(pt(B(.56,.13,.32),C.dk,[0,EV+.04,HZ+.12]),pt(new THREE.SphereGeometry(.1,8,6),0xfff1b0,[0,EV-.06,HZ+.22]));
 /* 안: 뒤 선반 줄 */
 const shelf=(arr,cx,cz,rot,seed)=>{const p=[];for(const a of[-.86,.86])for(const b of[-.27,.27])p.push(pt(B(.07,2.42,.07),C.or,[a,1.21,b]));
  for(const y of[.3,1.05,1.8,2.42])p.push(pt(B(1.84,.05,.64),C.shelf,[0,y,0]));
  for(const [y,k] of [[.33,0],[1.08,1],[1.83,2]])for(let j=0;j<3;j++){const w=.42+hb(seed+j,k)*.14,h=.28+hb(j,k+seed)*.2,cc=[C.box,C.bl,0x9fa86a,0xd6965a][(j+k+seed)%4];p.push(pt(lkRb(w,h,.48,.03,.015),cc,[-.56+j*.56,y+h/2,0]))}
  const g=mg(p);g.rotateY(rot);g.translate(cx,0,cz);arr.push(g)};
 const nB=sx77Nb(HX),bz=-HZ+.55;for(let k=0;k<nB;k++)shelf(G.base,(k-(nB-1)/2)*2.05,bz,0,k);
 for(const sx of[-1,1])for(const z of[-HZ+3.9,-HZ+6.0])shelf(G.base,sx*(HX-.55),z,Math.PI/2,sx>0?7:11);
 /* 가운데 뒤 화물 팔레트(상자 더미 + 비닐) */
 {const cx=0,cz=-HZ+2.8,p=[pt(B(1.4,.14,1.2),0xc8925a,[0,.07,0])];for(let k=0;k<2;k++)for(const [x,z] of [[-.34,-.28],[.34,-.28],[-.34,.28],[.34,.28]])p.push(pt(lkRb(.6,.42,.5,.03,.015),k?0xc89a5a:0xb98a4e,[x,.36+k*.44,z]));
  p.push(pt(lkRb(1.36,.9,1.12,.06,.02),0xdfe8ee,[0,.58,0],0,[1,1,1]));const g=mg(p);g.translate(cx,0,cz);G.base.push(g)}
 /* 지게차(앞 왼쪽 구석) */
 {const p=[],Y=0xf2b33a,K=0x2b2f36;p.push(pt(lkRb(1.0,.62,1.5,.06,.03),Y,[0,.55,0]),pt(lkRb(.98,.42,.5,.05,.03),0x6b6f76,[0,.5,-.6]),pt(lkRb(.5,.1,.5,.03,.02),K,[0,.92,.12]),pt(lkRb(.42,.5,.08,.03,.02),K,[0,1.18,-.12]));
  for(const x of[-.44,.44])for(const z of[-.45,.45])p.push(pt(cyl(.22,.22,.18,12),K,[x*1.08,.22,z],[0,0,Math.PI/2]));
  for(const x of[-.42,.42])p.push(pt(B(.06,1.95,.06),K,[x,1.05,-.52-0]),pt(B(.06,1.95,.06),K,[x,1.05,.55]));p.push(pt(B(.96,.06,1.2),K,[0,2.05,0]));
  for(const x of[-.42,.42])p.push(pt(B(.08,2.1,.08),0x4a4f56,[x,1.05,.82]));for(const x of[-.26,.26])p.push(pt(B(.1,.05,1.0),0x8b9097,[x,.1,1.35]));
  const g=mg(p);g.translate(-(HX-2.6),0,HZ-3.0);G.base.push(g)}
 /* 드럼통(앞 오른쪽 구석) */
 for(const [x,z,cc] of [[HX-1.0,HZ-1.2,0x3f7fd0],[HX-1.7,HZ-1.05,0xe0533f],[HX-1.25,HZ-1.85,0x3f7fd0]]){G.base.push(pt(cyl(.3,.3,.9,14),cc,[x,.45,z]),pt(cyl(.31,.31,.05,14),0x2b2f36,[x,.3,z]),pt(cyl(.31,.31,.05,14),0x2b2f36,[x,.66,z]))}
 /* 지붕(사라짐): 두 비탈 + 골 줄 + 용마루 + 환기통 + 양옆 박공 */
 {const a=Math.atan2(RG-EV+.13,HZ+.4),L=Math.hypot(HZ+.4,RG-EV+.13);
  for(const sz of[-1,1]){const parts=[pt(B(2*HX+.6,.14,L),C.roof,[0,0,0])];for(let x=-HX-.1;x<=HX+.11;x+=.5)parts.push(pt(B(.07,.06,L),C.roof2,[x,.09,0]));const s1=mg(parts);s1.rotateX(sz*a);s1.translate(0,(EV+RG)/2+.07,sz*(HZ/2+.2));G.roof.push(s1)}
  G.roof.push(pt(B(2*HX+.7,.18,.42),C.roof2,[0,RG+.09,0]));for(const x of[-HX/2,HX/2])G.roof.push(pt(cyl(.32,.36,.42,12),0xc9ced3,[x,RG+.36,0]),pt(cone(.42,.26,12),0xa9b0b7,[x,RG+.7,0]));
  for(const sx of[-1,1]){const sh=new THREE.Shape([new THREE.Vector2(-HZ,EV),new THREE.Vector2(HZ,EV),new THREE.Vector2(0,RG)]);const g=new THREE.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(sx*HX-.07,0,0);G.roof.push(pt(g,C.wall,[0,0,0]))}}
 const out={};for(const k in G)out[k]=mg(G[k]);return out}
/* 벽·안 물건 충돌(보이지 않는 막이, 1.8m 조각) */
function sx77Seg(L,ax,az,bx,bz,th){const len=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(len/1.8)),r=Math.atan2(-(bz-az),bx-ax),k=PLB(len/n/2+.05,th);for(let i=0;i<n;i++){const t=(i+.5)/n;L.push(addStruct({t:k,x:ax+(bx-ax)*t,z:az+(bz-az)*t,r,hp:1e9}))}}
spWarehouse=function(s,W0,th){const D=sx77WhDims(s.i),HX=D.hx,HZ=D.hz,key='spwh77_'+s.i,DW=SX77_DW;
 if(!GEO[key+'_base']){const g=sx77WhGeo(HX,HZ);for(const k in g){GEO[key+'_'+k]=g[k];if(k!=='roof')try{lkAO(g[k],.5,1)}catch(e){}}}
 const c=Math.cos(th),sn=Math.sin(th),W=(lx,lz)=>[s.x+lx*c+lz*sn,s.z-lx*sn+lz*c],y=hAt(s.x,s.z)-.03,b=mesh(GEO[key+'_base'],MATT);b.position.set(s.x,y,s.z);b.rotation.y=th;b.userData.layoutName='보급 창고';scene.add(b);
 const mk=k=>{const mt=MATT.clone();const m=mesh(GEO[key+'_'+k],mt);b.add(m);m.userData.mt=mt;return m},parts={};for(const k of['roof','front','back','left','right'])parts[k]=mk(k);
 let sign=null;try{sign=plSignText('📦 보급 창고',2.2,.42);sign.position.set(-(DW+HX)/2,2.3,HZ+.1);b.add(sign);sign.material.transparent=true}catch(e){}
 const bl=[],seg=(a,bb,t)=>{const A=W(a[0],a[1]),Bp=W(bb[0],bb[1]);sx77Seg(bl,A[0],A[1],Bp[0],Bp[1],t)},box2=(lx,lz,hx,hz,r=0)=>{const [x,z]=W(lx,lz);bl.push(addStruct({t:PLB(hx,hz),x,z,r:r+th,hp:1e9}))};
 seg([-HX,-HZ+.07],[HX,-HZ+.07],.16);for(const sx of[-1,1]){seg([sx*(HX-.07),-HZ],[sx*(HX-.07),HZ],.16);seg([sx*DW,HZ-.07],[sx*HX,HZ-.07],.16)}   /* 벽(문 자리만 비움) */
 {const w=sx77Nb(HX)*2.05/2;seg([-w,-HZ+.5],[w,-HZ+.5],.42)}                                                                                       /* 뒤 선반 줄(벽에 붙여서 뒤에 틈 없음) */
 for(const sx of[-1,1])seg([sx*(HX-.55),-HZ+2.9],[sx*(HX-.55),-HZ+7.0],.42);                                                                       /* 옆 선반 */
 box2(0,-HZ+2.8,.72,.62);box2(-(HX-2.6),HZ-3.0,.62,1.15);box2(HX-1.05,HZ-1.17,.95,1.02);                                                          /* 팔레트·지게차·드럼통(구석에 붙여서 틈 없음) */
 CLEARS.push([s.x,s.z,Math.hypot(HX,HZ)+1.5]);   /* 창고 속·둘레 나무·바위·풀 비우기 */
 b.userData.layoutBlocks=bl;SPWH.push({s,b,roof:parts.roof,front:parts.front,parts,sign,op:1,hx:HX,hz:HZ,v:77})};
/* 들어가면: 지붕 사라짐 + 카메라(+z) 쪽을 보는 벽은 반투명(문 쪽이든 옆이든) */
spWhUpd=function(dt){if(!SPWH.length||typeof P==='undefined'||!P)return;const ins=typeof INT!=='undefined'&&INT.on;
 for(const w of SPWH){const b=w.b;if(!b.parent||!w.parts)continue;const HX=w.hx,HZ=w.hz,dx=P.x-b.position.x,dz=P.z-b.position.z;if(dx*dx+dz*dz>(HX+HZ+8)**2&&w.op===1)continue;
  const r=b.rotation.y,c=Math.cos(r),sn=Math.sin(r),lx=dx*c-dz*sn,lz=dx*sn+dz*c,inside=!ins&&Math.abs(lx)<HX+.2&&lz>-HZ-.2&&lz<HZ+.8,tgt=inside?0:1;
  w.op+=(tgt-w.op)*Math.min(1,dt*7);if(Math.abs(w.op-tgt)<.01)w.op=tgt;
  const set=(m,o)=>{const mt=m.userData.mt;mt.opacity=o;mt.transparent=o<.995;mt.depthWrite=o>.6;m.visible=o>.02;m.castShadow=o>.6},fz={front:c,back:-c,left:sn,right:-sn},fo=k=>1-(1-(.16+.84*w.op))*clamp((fz[k]-.12)/.45,0,1);
  set(w.parts.roof,w.op);for(const k in fz)set(w.parts[k],fo(k));
  if(w.sign){const o=fo('front');w.sign.material.opacity=o;w.sign.visible=o>.02}}};

/* 길 끝은 창고 문 앞에서 끝나요(창고 바닥 위에 길이 깔리지 않게) */
for(const i in SP_THEME){if(SP_THEME[i]!==7||ROAD_GATE[i]===undefined||!SUPPLY_SITES[i])continue;const D=sx77WhDims(+i),th=ROAD_GATE[i],c=Math.cos(th),sn=Math.sin(th),[sx,sz]=SUPPLY_SITES[i];
 for(const r of ROADS){const keep=r.p.filter(([x,z])=>{const dx=x-sx,dz=z-sz,lx=dx*c-dz*sn,lz=dx*sn+dz*c;return!(Math.abs(lx)<D.hx+.6&&Math.abs(lz)<D.hz+.6)});if(keep.length!==r.p.length&&keep.length>1)r.p=keep}}
