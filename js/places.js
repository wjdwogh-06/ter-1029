'use strict';
/* ===== 특별한 곳 (기획자 요청 7·8차) =====
   1) 까마귀섬 낚시섬(FISHISLE 둘레, 메모1 x=137 z=135): 바닷가 낚시 캠프. 땅 모양 따라 굽은 흰 철조망(양 끝은 바닷물까지) + 앞쪽 철조망 문
      (누르면 열리고 4초 뒤 닫힘, 지금은 누구나) + 나무 데크·바다로 뻗은 잔교·묶인 배 + 판자 낚시 오두막 + 판매대 뒤 낚시섬 주인 + 덕장·그물·생선 상자
      + 모닥불과 통나무 의자 + 징검돌 길 + 줄 전구. 나중에 '낚시 도감을 다 채우면 들어오는 곳'이 될 자리
   2) 물개섬 특수 보급지(SPSUP, x=718 z=849): 층층이 쌓인 바위 절벽 언덕. 앞 흙 경사로로 올라가서, 안쪽 돌계단으로 파인 분지로 내려가면 특수 보급.
   땅(분지 파기·둘레 다지기)과 걷는 높이(spSurf)는 core.js, 여기서는 모양(메시)·벽·구조물·문·주인 */
const PLACES=[{k:'sp',n:'특수 보급지',x:SPSUP.x,z:SPSUP.z,c:'#ff7a3d'}];
DECO.iblk={g:'nil',s:1,bx:.95,bz:.4,hp:1e9};          /* 보이지 않는 벽(절벽·울타리) */
DECO.iblk2={g:'nil',s:1,bx:.42,bz:.42,hp:1e9};        /* 주인 자리 */
DECO.spsupply={g:'pl_spcrate',s:1,bx:.66,bz:.53,loot:4,og:'pl_spcrate_open',cd:5};   /* 특수 보급 상자: 열면 5일 뒤 다시 채워져요 */
DECO.spbeacon={g:'pl_beacon',s:1,bx:.22,bz:.22,hp:1e9};
const PLB=(bx,bz)=>{const k='pb_'+bx.toFixed(2)+'_'+bz.toFixed(2);if(!DECO[k])DECO[k]={g:'nil',s:1,bx,bz,hp:1e9};return k};   /* 크기별 보이지 않는 충돌 상자 */
let _plm2=null;const PLM2=()=>_plm2||(_plm2=Object.assign(MATT.clone(),{side:THREE.DoubleSide}));
const PLC=new THREE.Color();
const plCol=(hex,k=1)=>{PLC.setHex(hex).convertSRGBToLinear();return[PLC.r*k,PLC.g*k,PLC.b*k]};

/* ---------- 메시 조립 도구: 삼각형마다 원하는 방향(dir)을 보고 감는 순서를 맞춰요(뒤집힘 걱정 없음) ---------- */
function PLGeo(){this.p=[];this.c=[]}
PLGeo.prototype.tri=function(a,b,c,ca,cb,cc,dir){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 if(dir&&nx*dir[0]+ny*dir[1]+nz*dir[2]<0){const t=b;b=c;c=t;const tc=cb;cb=cc;cc=tc}this.p.push(...a,...b,...c);this.c.push(...ca,...cb,...cc)};
PLGeo.prototype.quad=function(a,b,c,d,ca,cb,cc,cd,dir){this.tri(a,b,c,ca,cb,cc,dir);this.tri(a,c,d,ca,cc,cd,dir)};
PLGeo.prototype.build=function(smooth){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeVertexNormals();if(smooth&&typeof lkSmooth==='function')lkSmooth(g,smooth);g.computeBoundingSphere();return g};
const plWave=(t,sd,amp)=>amp*(.5*Math.sin(6.283*(3*t)+sd*1.7)+.3*Math.sin(6.283*(7*t)+sd*3.1)+.2*Math.sin(6.283*(13*t)+sd*5.3));   /* 둘레를 따라 부드럽게 울퉁불퉁 */
/* 바위 색: 층마다 조금씩, 점마다 살짝 */
const plRock=(band,i,k=1)=>{const H=[0x6d6a78,0x84818e,0x938f9c,0x9f9ca7][band],v=.9+hash(i,band*7+3,61)*.2;return plCol(H,v*k)};

/* ---------- 모델: 문·상자·신호등 ---------- */
function plGeoParts(){const R=(w,h,d,c,b)=>typeof lkRb==='function'?lkRb(w,h,d,c,b):box(w,h,d),LM=typeof lkModel==='function';
 const PO=0xe9ecef,WI=0xd3d9df,WD2=0xa5622f,CR=0xf0d9a8,NV=0x2e3754,GD=0xe9c046;
 {const base=[];for(const x of[-1.32,1.32])base.push(pt(R(.22,3.15,.22,.06,.04),WD2,[x,1.575,0]),pt(R(.3,.1,.3,.04,.03),0x8e5226,[x,3.18,0]));
  base.push(pt(R(3.2,.72,.14,.12,.05),0xd99a5c,[0,2.78,.02]),pt(R(2.96,.52,.04,.08,.02),CR,[0,2.78,.1]));
  const leaf=[pt(R(2.42,.09,.09,.035,.02),PO,[1.25,1.82,0]),pt(R(2.42,.09,.09,.035,.02),PO,[1.25,.16,0]),pt(R(.09,1.74,.09,.035,.02),PO,[.07,.99,0]),pt(R(.09,1.74,.09,.035,.02),PO,[2.43,.99,0]),
   ...(typeof lkLattice==='function'?lkLattice(2.3,1.6,.1,.18,0,.3,WI,.03):[]),pt(R(.08,.26,.08,.03,.02),GD,[2.25,1.0,.06])];
  if(LM)lkModel('pl_cgate',base,{leaf:{g:leaf,pv:[-1.25,0,0]}});else GEO.pl_cgate=mg(base.concat(leaf))}
 {/* 특수 보급 상자(디자인 7차): 나무 받침 위 남색 철제 수송 궤짝. 가로 주름 철판, 금색 모서리 보강·걸쇠, 주황 화물 끈, 뚜껑에 흰 스텐실. 앞 불빛 띠(조각 `glow`)는 그대로. 크기·충돌 그대로 */
  const NV2=0x24304a,OR=0xf08a3c,WH=0xe9e4d6,DK=0x1c2436,body=[pt(box(1.3,.08,.16),0xa9753f,[0,.04,-.34]),pt(box(1.3,.08,.16),0xa9753f,[0,.04,.34]),pt(box(1.22,.84,.98),NV,[0,.52,0])];
  for(let k=0;k<4;k++)body.push(pt(box(1.25,.035,1.0),NV2,[0,.26+k*.17,0]));
  for(const sx of[-1,1])for(const sz of[-1,1]){body.push(pt(box(.07,.86,.07),GD,[sx*.6,.52,sz*.48]));for(const y of[.14,.9])body.push(pt(box(.2,.07,.03),GD,[sx*.52,y,sz*.495]),pt(box(.03,.07,.2),GD,[sx*.615,y,sz*.4]))}
  for(const sx of[-1,1])body.push(pt(box(.03,.07,.3),DK,[sx*.635,.62,0]),pt(box(.05,.04,.04),DK,[sx*.63,.62,.15]),pt(box(.05,.04,.04),DK,[sx*.63,.62,-.15]),pt(box(.12,.16,.03),GD,[sx*.36,.84,.5]),pt(box(.06,.05,.02),DK,[sx*.36,.8,.52]));
  body.push(pt(box(.7,.18,.02),DK,[0,.5,.495]),pt(box(.2,.2,.012),WH,[-.42,.3,.497]),pt(box(.12,.03,.006),NV,[-.42,.33,.505]),pt(box(.08,.03,.006),NV,[-.44,.28,.505]));
  const strap=z=>[pt(box(.09,.02,1.02),OR,[.22,z?z:1.03,0]),pt(box(.09,.86,.02),OR,[.22,.52,.5]),pt(box(.09,.86,.02),OR,[.22,.52,-.5]),pt(box(.13,.09,.035),0x8f99a4,[.22,.7,.515])];
  const lid=[pt(box(1.28,.1,1.04),NV2,[0,.97,0]),pt(box(1.32,.04,1.08),GD,[0,.93,0]),pt(box(.3,.03,.3),WH,[-.3,1.025,.06],[0,.2,0]),pt(box(.15,.035,.15),NV2,[-.3,1.03,.06],[0,.2+Math.PI/4,0]),pt(box(.07,.04,.07),GD,[-.3,1.03,.06],[0,.2+Math.PI/4,0]),...strap().slice(0,1)],glow=[pt(box(.6,.1,.02),0xffb547,[0,.5,.51])];
  if(LM)lkModel('pl_spcrate',body.concat(strap().slice(1),lid),{glow:{g:glow,pv:[0,0,0],glow:true}});else GEO.pl_spcrate=mg(body.concat(strap().slice(1),lid,glow));
  /* 열린 모습: 뚜껑은 뒤로 젖히고, 안에 짚 + 탄통 + 천 꾸러미, 끈은 풀려 앞에 늘어짐 */
  const g=mg(body.concat([pt(box(1.28,.1,1.04),NV2,[0,1.2,-.78],[1.15,0,0]),pt(box(1.32,.04,1.08),GD,[0,1.18,-.74],[1.15,0,0]),pt(box(1.14,.04,.9),0xd9b860,[0,.9,0]),pt(box(.3,.16,.2),0x6f7a4a,[-.3,.98,.1],[0,.3,0]),pt(box(.3,.16,.2),0x6f7a4a,[.05,.98,-.15],[0,-.2,0]),pt(box(.34,.12,.3),0xc9b28a,[.34,.96,.16],[0,.4,0]),pt(box(.09,.02,.5),OR,[.22,.02,.78],[0,.3,0]),pt(box(.09,.5,.02),OR,[.22,.3,.52],[-.12,0,0])]));
  if(typeof lkSmooth==='function')lkSmooth(g,50);if(typeof lkAO==='function'&&LM)lkAO(g);GEO.pl_spcrate_open=g;if(LM&&typeof lkAO==='function')for(const k of['pl_spcrate','pl_spcrate_b'])if(GEO[k])lkAO(GEO[k])}
 {const base=[pt(R(.5,.16,.5,.05,.04),0x6a7078,[0,.08,0]),pt(R(.12,3.1,.12,.04,.03),0x3f4450,[0,1.6,0]),pt(R(.5,.32,.03,.03,.01),0xff7a3d,[.3,2.9,0])],gl=[pt(new THREE.SphereGeometry(.17,12,8),0xffa24a,[0,3.25,0])];
  if(LM)lkModel('pl_beacon',base,{glow:{g:gl,pv:[0,0,0],glow:true}});else GEO.pl_beacon=mg(base.concat(gl))}}
function plSignText(txt,w=2.7,h=.5,px=74){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;
 const draw=()=>{const x=cv.getContext('2d');x.clearRect(0,0,512,96);x.fillStyle='#4a2f20';x.font=`900 ${px}px `+(typeof UIF!=='undefined'?UIF:'sans-serif');x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,52);tx.needsUpdate=true};
 draw();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}))}
const plAdd=(g,x,y,z,ry=0,m)=>{const o=mesh(g,m||MATT);if(y!==0)o.userData.layoutName="시설 소품";o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);return o};

/* ========== 2) 물개섬 특수 보급지: 바위 분지 (9차: 크게, 경사로·계단 옆모습) ========== */
/* 모서리 둥근 직사각형 둘레 N점(가운데 기준): {x,z,nx,nz,t} */
function plRRect2(ax,az,c,N){const sx=ax-c,sz=az-c,q=Math.PI*c/2,arc=(cx,cz,a0)=>u=>{const th=a0+u/c;return{x:cx+c*Math.cos(th),z:cz+c*Math.sin(th),nx:Math.cos(th),nz:Math.sin(th)}};
 const S=[[2*sz,u=>({x:ax,z:-sz+u,nx:1,nz:0})],[q,arc(sx,sz,0)],[2*sx,u=>({x:sx-u,z:az,nx:0,nz:1})],[q,arc(-sx,sz,Math.PI/2)],[2*sz,u=>({x:-ax,z:sz-u,nx:-1,nz:0})],[q,arc(-sx,-sz,Math.PI)],[2*sx,u=>({x:-sx+u,z:-az,nx:0,nz:-1})],[q,arc(sx,-sz,1.5*Math.PI)]],L=S.reduce((a,s)=>a+s[0],0),out=[];
 for(let i=0;i<N;i++){let u=i/N*L,p=null;for(const [l,f] of S){if(u<=l){p=f(u);break}u-=l}if(!p)p={x:ax,z:-sz,nx:1,nz:0};p.t=i/N;out.push(p)}return out}
/* 축에 맞춘 보이지 않는 벽 한 줄(1.8m 조각으로 나눠요: inStruct는 6m 안의 구조물만 봐요) */
function plWallSeg(ax,az,bx,bz,th=.4){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/1.8)),r=Math.atan2(-(bz-az),bx-ax),k=PLB(L/n/2+.05,th);for(let i=0;i<n;i++){const t=(i+.5)/n;addStruct({t:k,x:ax+(bx-ax)*t,z:az+(bz-az)*t,r,hp:1e9})}}
const plWood=0x8a5a36,plWoodD=0x6f4a2c,plRope=0xd9c49a;
/* 기울어진 막대(난간·줄): a→b */
function plBar(p,a,b,w,c){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),v=new THREE.Vector3(dx,dy,dz).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),v),e=new THREE.Euler().setFromQuaternion(q);
 p.push(pt(lkRb(L+.02,w,w,Math.min(.03,w/3),.02),c,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[e.x,e.y,e.z]))}
/* 처지는 밧줄 */
function plSag(p,a,b,sag=.12,c=plRope,w=.035){let prev=a;for(let k=1;k<=4;k++){const t=k/4,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*Math.PI)*sag,a[2]+(b[2]-a[2])*t];plBar(p,prev,q,w,c);prev=q}}
/* 감시탑(나무 다리 넷 + X 버팀 + 마루 + 난간 + 초록 천 지붕 + 사다리) */
function plTowerGeo(){const p=[],W=plWood,D=plWoodD,s=.8,H=3.3;
 for(const x of[-s,s])for(const z of[-s,s])p.push(pt(lkRb(.17,5.0,.17,.05,.03),W,[x,2.5,z]));
 for(const [y0,y1] of [[.25,1.75],[1.75,3.2]]){plBar(p,[-s,y0,s+.03],[s,y1,s+.03],.07,D);plBar(p,[s,y0,s+.03],[-s,y1,s+.03],.07,D);plBar(p,[s+.03,y0,-s],[s+.03,y1,s],.07,D);plBar(p,[s+.03,y0,s],[s+.03,y1,-s],.07,D);plBar(p,[-s-.03,y0,-s],[-s-.03,y1,s],.07,D);plBar(p,[-s-.03,y0,s],[-s-.03,y1,-s],.07,D)}
 const tone=[0xb98556,0xa67848,0xc08d5c];for(let k=0;k<7;k++)p.push(pt(lkRb(.3,.12,2.1,.03,.02),tone[k%3],[-.9+k*.3,H,0]));
 for(const y of[H+.45,H+.9]){p.push(pt(lkRb(1.9,.08,.08,.03,.02),D,[0,y,-s]),pt(lkRb(.08,.08,1.9,.03,.02),D,[s,y,0]),pt(lkRb(.08,.08,1.9,.03,.02),D,[-s,y,0]),pt(lkRb(.6,.08,.08,.03,.02),D,[-.5,y,s]),pt(lkRb(.6,.08,.08,.03,.02),D,[.5,y,s]))}
 p.push(pt(cone(1.6,.85,4),0x5c7a3c,[0,5.4,0],[0,Math.PI/4,0]),pt(lkRb(2.05,.08,2.05,.03,.02),0x4f6a34,[0,5.0,0]),pt(new THREE.SphereGeometry(.08,8,6),0xd9c49a,[0,5.86,0]));
 for(const x of[-.27,.27])p.push(pt(lkRb(.07,H+.05,.07,.02,.02),D,[x,H/2,s+.28],[-.08,0,0]));for(let y=.35;y<H;y+=.36)p.push(pt(lkRb(.6,.05,.06,.02,.01),W,[0,y,s+.28-y*.08]));
 return mg(p)}
/* 위장망 그늘(기둥 넷 + 처진 망) */
function plShadeGeo(w,d,h){const p=[];for(const x of[-w/2,w/2])for(const z of[-d/2,d/2])p.push(pt(cyl(.05,.06,h,8),0x5a5f66,[x,h/2,z]));
 const g=new PLGeo(),nx=8,nz=6,C=[0x5f7a3a,0x7d8a4a,0x8a7a4f,0x4f6a34],P=(i,j)=>{const u=i/nx,v=j/nz;return[-w/2-.15+(w+.3)*u,h+.03-.28*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+(hash(i,j,41)-.5)*.05,-d/2-.15+(d+.3)*v]},cl=(i,j)=>plCol(C[Math.min(3,(hash(i>>1,j>>1,43)*4)|0)],.92+hash(i,j,44)*.16);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)g.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),cl(i,j),cl(i+1,j),cl(i+1,j+1),cl(i,j+1),[0,1,0]);
 return{poles:mg(p),net:g.build(30)}}
/* 접이식 탁자 + 지도 + 무전기 + 의자 */
function plTableGeo(){const p=[pt(lkRb(1.6,.07,.8,.03,.02),0x7d6a4f,[0,.78,0]),pt(lkRb(.62,.012,.46,.01,.005),0xe8dcb8,[-.3,.82,.05]),pt(lkRb(.16,.014,.16,.01,.005),0xff7a3d,[-.24,.83,.08])];
 for(const x of[-.72,.72])for(const z of[-.32,.32])p.push(pt(lkRb(.06,.78,.06,.02,.01),0x4a4f57,[x,.39,z]));
 if(GEO.radio)p.push(pt(GEO.radio,null,[.42,.81,-.05],[0,-.3,0],[.85,.85,.85]));
 for(const [x,z] of[[-.35,.75],[.5,.7]])p.push(pt(cyl(.19,.17,.06,12),0x5a5f66,[x,.46,z]),pt(cyl(.03,.03,.44,6),0x4a4f57,[x,.22,z]));return mg(p)}
/* 모래주머니 줄(아래 n개 + 위 n-1개) */
function plSandbagGeo(n){const p=[],C=[0xb9a77c,0xae9c70,0xc2b088];for(let r=0;r<2;r++){const m=n-r;for(let k=0;k<m;k++)p.push(pt(lkRb(.6,.25,.38,.11,.07),C[(k+r*2)%3],[(k-(m-1)/2)*.58,.13+r*.23,(hash(k,r,51)-.5)*.05],[0,(hash(k,r,52)-.5)*.12,0]))}const g=mg(p);lkSmooth(g,50);return g}
/* 깃대 + 주황 깃발 */
function plFlagGeo(){const p=[pt(cyl(.05,.065,4.6,10),0xd8dde2,[0,2.3,0]),pt(new THREE.SphereGeometry(.09,10,7),0xe9c046,[0,4.65,0]),pt(lkRb(.36,.14,.36,.04,.03),0x6a7078,[0,.07,0])];
 const g=new PLGeo(),n=8,F=(i,j)=>[.06+1.35*i/n,4.45-.82*j/2,Math.sin(i/n*Math.PI*1.6)*.12*(i/n)],cl=(i,j)=>j===1&&false?0:plCol(0xff7a3d,.95);
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){const c=j===0?plCol(0xff7a3d):plCol(0xff8f55);g.quad(F(i,j),F(i+1,j),F(i+1,j+1),F(i,j+1),c,c,c,c,[0,0,1])}
 return{pole:mg(p),cloth:g.build()}}
/* 길쭉한 주황 고깔 */
function plConeGeo(){return mg([pt(lkRb(.38,.05,.38,.04,.02),0xff7a3d,[0,.025,0]),pt(cyl(.035,.15,.5,10),0xff7a3d,[0,.3,0]),pt(cyl(.085,.11,.09,10),0xf4f4f4,[0,.27,0]),pt(cyl(.06,.075,.06,10),0xf4f4f4,[0,.44,0])])}
/* 노란 경고 간판(나무 기둥 둘) */
function plBoardGeo(w=2.5,h=.78){return mg([...[-w/2+.2,w/2-.2].map(x=>pt(lkRb(.13,1.55,.13,.04,.03),plWood,[x,.78,-.04])),pt(lkRb(w+.12,h+.12,.08,.06,.03),0x3a3f4a,[0,1.32,0]),pt(lkRb(w,h,.1,.05,.03),0xf2c94c,[0,1.32,.02]),
 ...[0,1,2,3,4,5,6,7].map(k=>pt(lkRb(.18,.1,.11,.02,.01),k%2?0x3a3f4a:0xf2c94c,[-w/2+.15+k*(w-.3)/7,.95,.03]))])}

function plCrater(){const S2=SPSUP,R=S2.rp,T=S2.st,X=S2.x,Z=S2.z,G=S2.h,Hr=G+S2.top,Hb=G-S2.dig,N=208,UP=[0,1,0];
 const O=plRRect2(S2.AX,S2.AZ,S2.ac,N),I=plRRect2(S2.BX,S2.BZ,S2.bc,N);
 const fo=p=>p.nz>.7&&p.x>R.x0-1.4&&p.x<R.x2+.9?.1:1,fi=p=>p.nz<-.7&&p.x>T.x0-.9&&p.x<T.x2+.9?.08:1;   /* 경사로·계단이 붙는 곳은 절벽을 곧게 */
 const ringO=(off,y,band,sd)=>O.map((p,i)=>{const k=fo(p),o=(off+plWave(p.t,sd,.18)+(hash(i,band,71)-.5)*.1)*k;return[X+p.x+p.nx*o,y+plWave(p.t,sd+9,.07)*k,Z+p.z+p.nz*o]});
 const ringI=(off,y,band,sd)=>I.map((p,i)=>{const k=fi(p),o=(off+plWave(p.t,sd,.13)+(hash(i,band,73)-.5)*.08)*k;return[X+p.x+p.nx*o,y+plWave(p.t,sd+9,.06)*k,Z+p.z+p.nz*o]});
 const g=new PLGeo();
 const band=(rings,cols,outward,isIn)=>{for(let r=0;r<rings.length-1;r++){const A=rings[r],B=rings[r+1];for(let i=0;i<N;i++){const j=(i+1)%N,P=isIn?I[i]:O[i],dir=outward?[P.nx,0,P.nz]:[-P.nx,0,-P.nz];
   const lip=Math.abs(A[i][1]-B[i][1])<.15;g.quad(A[i],A[j],B[j],B[i],cols(r,i),cols(r,j),cols(r+1,j),cols(r+1,i),lip?UP:dir)}}};
 /* 바깥 절벽: 아래가 넓고 위로 좁아지는 세 층 + 층마다 턱 */
 {const L=[[G-.35,.66,0],[G+.52,.54,0],[G+.52,.34,1],[G+1.24,.26,1],[G+1.24,.13,2],[Hr-.02,0,2]],rs=L.map(q=>ringO(q[1],q[0],q[2],q[2]*2+1)),bk=L.map(q=>q[2]);
  band(rs,(r,i)=>r===5?plCol(0x8c9a6a,.95+hash(i,9,5)*.1):r===2||r===4?plRock(bk[r],i,1.12):plRock(bk[r],i),true,false)}
 /* 안쪽 절벽(분지 쪽을 봄) */
 {const L=[[Hb-.3,-.5,0],[Hb+.74,-.4,0],[Hb+.74,-.26,1],[Hb+1.64,-.18,1],[Hb+1.64,-.08,2],[Hr-.02,0,2]],rs=L.map(q=>ringI(q[1],q[0],q[2],q[2]*2+5)),bk=L.map(q=>q[2]);
  band(rs,(r,i)=>r===5?plCol(0x8c9a6a,.95+hash(i,11,5)*.1):r===2||r===4?plRock(bk[r],i,1.1):plRock(bk[r],i,.95),false,true)}
 scene.add(mesh(g.build(48),PLM2()));
 /* 꼭대기 풀(TERR) + 가장자리 늘어뜨림 */
 {const t=new PLGeo(),Ot=O.map(p=>{const o=(.14+plWave(p.t,1,.16))*fo(p);return[X+p.x+p.nx*o,Hr,Z+p.z+p.nz*o]}),It=I.map(p=>{const o=(-.1+plWave(p.t,5,.12))*fi(p);return[X+p.x+p.nx*o,Hr,Z+p.z+p.nz*o]});
  const gc=i=>plCol(0x74b545,.92+hash(i,2,9)*.16);for(let i=0;i<N;i++){const j=(i+1)%N;t.quad(It[i],It[j],Ot[j],Ot[i],gc(i),gc(j),gc(j),gc(i),UP)}
  const cap=mesh(t.build(),TERR);cap.receiveShadow=true;scene.add(cap);
  const s=new PLGeo(),sc=i=>plCol(0x5f9a3c,.9+hash(i,4,9)*.12);for(let i=0;i<N;i++){const j=(i+1)%N;
   const o0=Ot[i],o1=Ot[j],d0=[o0[0],o0[1]-.24,o0[2]],d1=[o1[0],o1[1]-.24,o1[2]];s.quad(o0,o1,d1,d0,sc(i),sc(j),sc(j),sc(i),[O[i].nx,0,O[i].nz]);
   const a0=It[i],a1=It[j],b0=[a0[0],a0[1]-.2,a0[2]],b1=[a1[0],a1[1]-.2,a1[2]];s.quad(a0,a1,b1,b0,sc(i),sc(j),sc(j),sc(i),[-I[i].nx,0,-I[i].nz])}
  scene.add(mesh(s.build(40),PLM2()))}
 /* 앞 경사로: 절벽에 붙어 서쪽에서 동쪽으로 올라가요(카메라에서 옆모습). 흙길 + 돌 옹벽 + 나무 난간 */
 const rz0=S2.AZ+R.z0,rz1=rz0+R.w,hy=x=>x>=R.x1?Hr+.02:Math.max(G+.03,G+(Hr+.02-G)*clamp((x-R.x0)/(R.x1-R.x0),0,1));
 {const xs=[];for(let x=R.x0;x<R.x2-.05;x+=.95)xs.push(x);xs.push(R.x1);xs.push(R.x2);xs.sort((a,b)=>a-b);
  const t=new PLGeo(),zs=[rz0-.1,rz0+.6,(rz0+rz1)/2,rz1-.6,rz1],cc=(k,i)=>plCol(k===0||k===4?0x8f7a54:k===2?0xa38a60:0x9a8259,.94+hash(i,k,7)*.1);
  for(let i=0;i<xs.length-1;i++){const xa=xs[i],xb=xs[i+1];for(let k=0;k<4;k++)t.quad([X+xa,hy(xa),Z+zs[k]],[X+xb,hy(xb),Z+zs[k]],[X+xb,hy(xb),Z+zs[k+1]],[X+xa,hy(xa),Z+zs[k+1]],cc(k,i),cc(k,i+1),cc(k+1,i+1),cc(k+1,i),UP)}
  {const c=plCol(0x9a8259);t.quad([X+R.x1,Hr+.02,Z+S2.AZ-.7],[X+R.x2,Hr+.02,Z+S2.AZ-.7],[X+R.x2,Hr+.02,Z+rz0-.1],[X+R.x1,Hr+.02,Z+rz0-.1],c,c,c,c,UP)}
  const rm=mesh(t.build(),TERR);rm.receiveShadow=true;scene.add(rm);
  /* 옹벽: 아래·위 두 줄 돌 + 갓돌 */
  const w=new PLGeo(),yb=G-.35;for(let i=0;i<xs.length-1;i++){const xa=xs[i],xb=xs[i+1],ta=hy(xa)-.1,tb=hy(xb)-.1,ma=yb+(ta-yb)*.48,mb=yb+(tb-yb)*.48,c0=plRock(0,i,1.05),c1=plRock(1,i,1.08+hash(i,3,77)*.08);
   w.quad([X+xa,yb,Z+rz1],[X+xb,yb,Z+rz1],[X+xb,mb,Z+rz1],[X+xa,ma,Z+rz1],c0,c0,c0,c0,[0,0,1]);w.quad([X+xa,ma+.02,Z+rz1+.01],[X+xb,mb+.02,Z+rz1+.01],[X+xb,tb,Z+rz1+.01],[X+xa,ta,Z+rz1+.01],c1,c1,c1,c1,[0,0,1])}
  {const c=plRock(1,3,1.05);w.quad([X+R.x2,yb,Z+rz0-.1],[X+R.x2,yb,Z+rz1],[X+R.x2,Hr+.02,Z+rz1],[X+R.x2,Hr+.02,Z+rz0-.1],c,c,c,c,[1,0,0])}
  scene.add(mesh(w.build(),PLM2()));
  const p=[],sl=Math.atan((Hr-G)/(R.x1-R.x0));
  for(let x=R.x0+.5;x<R.x1-.2;x+=.9)p.push(pt(lkRb(.92,.12,.34,.04,.03),0xb6afa4,[x+.45,hy(x+.45)-.04,rz1-.05],[0,0,sl]));
  for(let x=R.x1;x<R.x2;x+=.95)p.push(pt(lkRb(.97,.12,.34,.04,.03),0xb6afa4,[x+.475,Hr-.02,rz1-.05]));
  const px=[];for(let x=R.x0+1.4;x<R.x2-.15;x+=1.6)px.push(x);px.push(R.x2-.2);
  px.forEach((x,i)=>{p.push(pt(lkRb(.13,1.0,.13,.04,.03),plWood,[x,hy(x)+.5,rz1-.2]));if(i)for(const y of[.5,.92])plBar(p,[px[i-1],hy(px[i-1])+y,rz1-.2],[x,hy(x)+y,rz1-.2],.075,plWoodD)});
  for(const z of[rz0+.5,(rz0+rz1)/2])p.push(pt(lkRb(.13,1.0,.13,.04,.03),plWood,[R.x2-.2,Hr+.5,z]));for(const y of[.5,.92])plBar(p,[R.x2-.2,Hr+y,rz0+.5],[R.x2-.2,Hr+y,rz1-.2],.075,plWoodD);
  const g2=mg(p);lkSmooth(g2,40);plAdd(g2,X,0,Z)}
 /* 뒤 돌계단: 분지 뒤 벽에 붙어 서쪽(꼭대기 마루)에서 동쪽으로 내려가요. 칸마다 밝은 디딤돌 + 나무 난간 */
 {const zb=-S2.BZ-.28,zf=-S2.BZ+T.w,n=10,yb=Hb-.3,p=[],d=(T.x2-T.x1)/n,sy=x=>x<=T.x1?Hr:Hb+(Hr-Hb)*(1-clamp((x-T.x1)/(T.x2-T.x1),0,1));
  p.push(pt(lkRb(T.x1-T.x0+.02,Hr+.02-yb,zf-zb,.08,.05),0x8b8579,[(T.x0+T.x1)/2,(yb+Hr+.02)/2,(zb+zf)/2]),pt(lkRb(T.x1-T.x0+.08,.09,zf-zb+.06,.03,.02),0xb3aa98,[(T.x0+T.x1)/2,Hr+.03,(zb+zf)/2]));
  for(let k=0;k<n;k++){const xc=T.x1+(k+.5)*d,ty=Hr-(Hr-Hb)*(k+.5)/n+.02,h=ty-yb;p.push(pt(lkRb(d+.03,h,zf-zb,.05,.04),k%2?0x8b8579:0x817b70,[xc,yb+h/2,(zb+zf)/2]),pt(lkRb(d+.05,.08,zf-zb+.05,.02,.02),k%2?0xb3aa98:0xa89f8d,[xc,ty+.01,(zb+zf)/2+.02]))}
  const px=[T.x0+.2];for(let x=T.x1;x<T.x2-.3;x+=1.45)px.push(x);px.push(T.x2-.35);
  px.forEach((x,i)=>{const y=sy(x);p.push(pt(lkRb(.12,.95,.12,.04,.03),plWood,[x,y+.47,zf-.15]));if(i)for(const yy of[.48,.88])plBar(p,[px[i-1],sy(px[i-1])+yy,zf-.15],[x,y+yy,zf-.15],.07,plWoodD)});
  p.push(pt(lkRb(.12,.95,.12,.04,.03),plWood,[T.x0+.2,Hr+.47,zb+.5]));for(const yy of[.48,.88])plBar(p,[T.x0+.2,Hr+yy,zb+.5],[T.x0+.2,Hr+yy,zf-.15],.07,plWoodD);
  const sg=mg(p);lkSmooth(sg,40);plAdd(sg,X,0,Z)}
 /* 바위 무더기(절벽 밑·꼭대기·분지 모서리) */
 {const rk=[],C=[0x8e8e96,0x83838c,0x9a9aa2,0x7f7c88];let i=0;const B=(r,x,y,z,sy=.85)=>rk.push(lkBoulder(r,C[i%4],i++*3+1,[x,y,z],sy));
  for(let k=0;k<N;k+=5){const p=O[k];if(p.nz>.5&&p.x>R.x0-2.2&&p.x<R.x2+1.4)continue;const h0=hash(k,1,33);if(h0<.3)continue;
   const o=.9+hash(k,2,33)*.8,r=.4+hash(k,3,33)*.6;B(r,p.x+p.nx*o,G-.18,p.z+p.nz*o,.8+hash(k,4,33)*.3);if(h0>.72)B(r*.55,p.x+p.nx*(o+r*.9)+p.nz*.4,G-.12,p.z+p.nz*(o+r*.9)-p.nx*.4,.7)}
  for(let k=2;k<N;k+=9){const p=O[k];if(p.nz>.5&&p.x>R.x1-1&&p.x<R.x2+1)continue;B(.2+hash(k,5,33)*.2,p.x-p.nx*.6,Hr-.04,p.z-p.nz*.6,.7)}
  for(const [x,z,r] of [[-9.8,6.6,.55],[-10.0,5.6,.32],[9.9,6.7,.5],[10.0,-3.4,.36],[-3.5,6.9,.3],[6.2,-6.9,.4]])B(r,x,Hb-.08,z,.8);
  for(let x=R.x0+1;x<R.x2;x+=1.3)if(hash(x*10|0,7,33)>.45)B(.2+hash(x*10|0,8,33)*.14,x,G-.04,rz1+.55+hash(x*10|0,9,33)*.4,.75);
  const rg=mg(rk);lkSmooth(rg,70);plAdd(rg,X,0,Z)}
 /* 테두리: 나무·덤불·깃발·감시탑·안쪽 밧줄 울타리 */
 {const v=[];const put=(k,x,y,z,s,ry)=>{if(GEO[k])v.push(pt(GEO[k],null,[x,y,z],[0,ry,0],[s,s,s]))};
  put('tree_single_A',-13.0,Hr-.05,9.4,2.8,.3);put('tree_single_B',S2.AX+2.4,G-.05,1.8,2.7,1.1);put('tree_single_A',4.6,G-.05,-S2.AZ-2.8,3.0,2);put('tree_single_B',-5.2,G-.05,-S2.AZ-3.2,2.8,.6);put('tree_single_A',-S2.AX-2.6,G-.05,-3.5,2.6,1.7);
  put('bush',12.2,Hr-.04,8.7,.62,.5);put('bush',-12.3,Hr-.04,-2.2,.55,1.4);put('bush',7.2,Hr-.04,-9.3,.48,2.2);put('bush',-8.6,Hr-.04,9.2,.5,.2);
  put('bush',-S2.AX-1.2,G-.05,2.2,.75,.2);put('bush',S2.AX+1.1,G-.05,-4.5,.68,1.3);put('bush',S2.AX+.9,G-.05,5.2,.6,2.1);put('bush',-S2.AX-.9,G-.05,-7.5,.7,.9);
  put('bush',-9.7,Hb-.04,6.6,.52,.9);put('bush',9.6,Hb-.04,6.4,.46,2.6);put('bush',9.8,Hb-.04,-6.6,.5,1.6);
  if(v.length)plAdd(mg(v),X,0,Z)}
 for(const [x,z] of [[-13.0,9.4],[SPSUP.AX+2.4,1.8],[4.6,-SPSUP.AZ-2.8],[-5.2,-SPSUP.AZ-3.2],[-SPSUP.AX-2.6,-3.5]])addStruct({t:PLB(.3,.3),x:X+x,z:Z+z,r:0,hp:1e9});
 {const tw=plAdd(plTowerGeo(),X+11.6,Hr-.02,Z-8.5,-.12);for(const [lx,lz] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]]){const c=Math.cos(-.12),s=Math.sin(-.12);addStruct({t:PLB(.14,.14),x:X+11.6+lx*c+lz*s,z:Z-8.5-lx*s+lz*c,r:0,hp:1e9})}
  const l=glow(0xffc46a,2.6,.6);l.position.set(X+11.6,Hr+4.7,Z-8.5);l.visible=false;scene.add(l);if(typeof PLAMPS!=='undefined')PLAMPS.push(l);
  const lan=mesh(mg([pt(lkRb(.2,.26,.2,.05,.03),0xffd58a,[0,0,0])]),typeof LKGLOW!=='undefined'?LKGLOW:MATT);lan.position.set(X+11.6,Hr+4.75,Z-8.5);scene.add(lan)}
 {const f=plFlagGeo();plAdd(f.pole,X-12.9,Hr-.02,Z-9.6);plAdd(f.cloth,X-12.9,Hr-.02,Z-9.6,0,PLM2());addStruct({t:PLB(.18,.18),x:X-12.9,z:Z-9.6,r:0,hp:1e9})}
 {const p=[],ps=[];for(let k=0;k<N;k+=6){const q=I[k];if(q.nz<-.7&&q.x>T.x0-.4&&q.x<T.x1+.3)continue;ps.push([q.x+q.nx*.42,q.z+q.nz*.42,k])}
  ps.forEach((a,i)=>{p.push(pt(lkRb(.11,.75,.11,.04,.03),plWood,[a[0],Hr+.37,a[1]]));const b=ps[(i+1)%ps.length];if(Math.abs(b[2]-a[2])<=6||b[2]<a[2]&&N-a[2]+b[2]<=6)plSag(p,[a[0],Hr+.66,a[1]],[b[0],Hr+.66,b[1]],.1)});
  const rg=mg(p);lkSmooth(rg,40);plAdd(rg,X,0,Z)}
 /* 경사로 아래: 경고 간판 + 가로등 2 */
 {const b=plAdd(plBoardGeo(),X+R.x0-3.4,G-.02,Z+S2.AZ+5.0,.2),t=plSignText('⚠ 특수 보급지',2.3,.46,70);t.position.set(0,1.32,.08);b.add(t);addStruct({t:PLB(1.3,.14),x:X+R.x0-3.4,z:Z+S2.AZ+5.0,r:.2,hp:1e9})}
 const lamp=(x,z,y,ry)=>{if(!GEO.plamp)return;plAdd(GEO.plamp,X+x,y,Z+z,ry);const s=glow(0xffc46a,3.4,.65);s.position.set(X+x+Math.sin(ry)*.5,y+2.75,Z+z+Math.cos(ry)*.5);s.visible=false;scene.add(s);if(typeof PLAMPS!=='undefined')PLAMPS.push(s);addStruct({t:PLB(.14,.14),x:X+x,z:Z+z,r:0,hp:1e9})};
 lamp(R.x0-.9,rz1+.7,G-.02,Math.PI/2);lamp(R.x2-.55,rz0+.35,Hr,-Math.PI/2);
 /* 분지 바닥: 떨어진 보급(낙하산·주황 고깔), 위장망 그늘 + 무전 탁자, 천막, 발전기, 탄약 팔레트, 드럼통, 모래주머니, 신호등 */
 {const v=[],add=(k,x,z,ry=0,s=1,y=Hb)=>{if(GEO[k])v.push(pt(GEO[k],null,[x,y,z],[0,ry,0],[s,s,s]))};
  add('chute',-2.9,-1.4,.5,1.15);
  const cg=plConeGeo();for(let k=0;k<7;k++){const a=-.3+k*.95,x=.4+Math.cos(a)*3.6,z=1.1+Math.sin(a)*3.0;v.push(pt(cg,null,[x,Hb,z],[0,a,0]))}
  add('suptent',7.4,-5.0,0,1.05);add('lk_pallet',-8.7,-1.2,.1,1);add('ammostack',-8.7,-1.2,.2,1.1,Hb+.16);add('jerry',-7.3,-.4,.5);add('jerry',-6.9,-.1,1.2);add('tarppile',4.6,-3.9,.3,1.1);
  add('lk_pallet',-9.4,-6.1,1.57,1.05);add('ammostack',-9.4,-5.6,1.5,1,Hb+.16);add('ammostack',-9.5,-6.7,1.6,.95,Hb+.16);
  add('lk_drum_1',9.4,-.9,.2,.95);add('lk_drum_0',9.0,-.1,1.2,.95);add('lk_drum_2',9.8,.0,2.0,.95);add('lk_gen',8.7,1.2,-1.57,1);
  for(const [x,z] of [[3.2,3.8],[-3.1,4.6],[-6.2,-2.6]])v.push(pt(GEO.flarecan||cg,null,[x,Hb,z],[Math.PI/2,0,hash(x*9|0,1,3)*6],[1,1,1]));
  const g=mg(v);plAdd(g,X,0,Z)}
 {const sh=plShadeGeo(3.6,2.6,2.2);plAdd(sh.poles,X+5.9,Hb,Z+3.6);plAdd(sh.net,X+5.9,Hb,Z+3.6,0,PLM2()).castShadow=true;plAdd(plTableGeo(),X+5.9,Hb,Z+3.5,0);
  for(const [x,z] of[[-1.8,-1.3],[1.8,-1.3],[-1.8,1.3],[1.8,1.3]])addStruct({t:PLB(.08,.08),x:X+5.9+x,z:Z+3.6+z,r:0,hp:1e9});addStruct({t:PLB(.85,.45),x:X+5.9,z:Z+3.5,r:0,hp:1e9});
  /* 발전기 → 그늘 전선 */ const p=[];plBar(p,[8.2,Hb+.05,1.3],[6.9,Hb+.03,2.6],.035,0x2c3346);plBar(p,[6.9,Hb+.03,2.6],[6.5,Hb+.78,3.3],.03,0x2c3346);plAdd(mg(p),X,0,Z)}
 {const sb=plSandbagGeo(6);plAdd(sb,X-6.0,Hb,Z+4.4,.35);addStruct({t:PLB(1.75,.24),x:X-6.0,z:Z+4.4,r:.35,hp:1e9});plAdd(plSandbagGeo(5),X+2.6,Hb,Z+6.0,-.12);addStruct({t:PLB(1.45,.24),x:X+2.6,z:Z+6.0,r:-.12,hp:1e9})}
 for(const [x,z,bx,bz,r] of [[7.4,-5.0,1.75,.95,0],[-8.7,-1.2,.65,.55,.1],[-9.5,-6.0,1.0,1.45,0],[4.6,-3.9,.65,.5,.3],[9.4,-.4,.75,.75,0],[8.7,1.2,.45,.62,0],[-7.1,-.25,.35,.35,0]])addStruct({t:PLB(bx,bz),x:X+x,z:Z+z,r,hp:1e9});
 {const c0=addStruct({t:'spsupply',x:X-.9,z:Z+1.6,r:.15}),c1=addStruct({t:'spsupply',x:X+1.8,z:Z+.3,r:-.25});c0.li='sp0';c1.li='sp1'}
 {const b=addStruct({t:'spbeacon',x:X-9.2,z:Z+5.0,r:0,hp:1e9}),s=glow(0xff8a3d,3.6,.7);s.position.set(b.x,Hb+3.25,b.z);s.visible=false;scene.add(s);if(typeof PLAMPS!=='undefined')PLAMPS.push(s)}
 for(const [x,z,r] of [[-9.7,3.4,1.2],[4.9,-6.6,-.3]])addStruct({t:'suplamp',x:X+x,z:Z+z,r});
 /* 보이지 않는 벽: 바깥 절벽(경사로 꼭대기 마루 빼고), 안쪽 절벽(계단 자리 빼고), 경사로 바깥·끝, 계단 앞·꼭대기 끝·테두리 쪽 */
 const contour=(f,v)=>{const pts=[];for(let a=0;a<=360;a+=.4){const an=a*Math.PI/180,dx=Math.cos(an),dz=Math.sin(an);let lo=0,hi=22;for(let k=0;k<24;k++){const m=(lo+hi)/2;f(X+dx*m,Z+dz*m)<v?lo=m:hi=m}pts.push([X+dx*lo,Z+dz*lo])}return pts};
 const runWalls=(pts,cut)=>{const keep=pts.map(([x,z])=>!cut(x-X,z-Z)),runs=[];let cur=[];
  pts.forEach((q,i)=>{if(keep[i])cur.push(q);else if(cur.length){runs.push(cur);cur=[]}});if(cur.length){if(runs.length&&keep[0])runs[0]=cur.concat(runs[0]);else runs.push(cur)}
  for(const Rn of runs){let L=0;const cum=[0];for(let i=1;i<Rn.length;i++){L+=Math.hypot(Rn[i][0]-Rn[i-1][0],Rn[i][1]-Rn[i-1][1]);cum.push(L)}
   const n=Math.max(1,Math.ceil(L/1.6));for(let k=0;k<=n;k++){const u=L*k/n;let i=1;while(i<Rn.length-1&&cum[i]<u)i++;const a=Rn[i-1],b=Rn[i],t=clamp((u-cum[i-1])/((cum[i]-cum[i-1])||1),0,1);
    addStruct({t:'iblk',x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,r:Math.atan2(-(b[1]-a[1]),b[0]-a[0]),hp:1e9})}}};
 runWalls(contour(spOut,.28),(x,z)=>z>0&&x>R.x1-.95&&x<R.x2+.95);
 runWalls(contour(spIn,-.28),(x,z)=>z<0&&x>T.x0-1.35&&x<T.x2+.95);
 plWallSeg(X+R.x0+1.8,Z+rz1+.4,X+R.x2+.8,Z+rz1+.4);plWallSeg(X+R.x2+.4,Z+S2.AZ-.2,X+R.x2+.4,Z+rz1+.4);   /* 경사로 바깥 · 꼭대기 동쪽 끝 */
 plWallSeg(X+T.x1,Z-S2.BZ-.28,X+T.x2+1.2,Z-S2.BZ-.28);plWallSeg(X+T.x0-.4,Z-S2.BZ-.9,X+T.x0-.4,Z-S2.BZ+T.w+.8);plWallSeg(X+T.x0-.8,Z-S2.BZ+T.w+.4,X+T.x2-.45,Z-S2.BZ+T.w+.4);   /* 계단 테두리 쪽 · 꼭대기 서쪽 끝 · 계단 앞 */
 CLEARS.push([X,Z+2,22])}

/* ========== 1) 까마귀섬 낚시섬: 바닷가 낚시 캠프 ========== */
const FCAMP={deckY:1.46,deck:[-20.6,-11.2,-5.2,.6],porch:[-17.8,-12.4,.6,2.5],pier:[-30.5,-20.6,-2.0,.2],hut:[-15.2,-2.85,5.0,3.6],npc:[-15.1,1.0],stall:[-15.1,2.0],gate:[-1,12.4],
 fire:[-.5,1.0],pier2:[1.8,4.2,-33,-22.6],smoke:[13.0,-4.4],dex:[4.2,9.6]};   /* 9차: 문을 남쪽으로 옮기고 마당·훈제실·북쪽 잔교·도감 게시판 자리 */
function plStallGeo(){const WD=0xb9773f,WD2=0x8f5a30,CR=0xf0d9a8,p=[pt(lkRb(2.5,.9,.78,.08,.04),WD,[0,.45,0]),pt(lkRb(2.62,.08,.9,.04,.03),CR,[0,.94,0])];for(let i=0;i<5;i++)p.push(pt(lkRb(.06,.72,.03,.02,.01),WD2,[-1.0+i*.5,.45,.4]));
 p.push(pt(lkRb(1.3,.1,.6,.05,.03),0xbfe8f5,[-.5,1.03,0]));for(const [id,x,s,ry] of [['f_tuna',-.85,.38,.3],['f_salmon',-.45,.44,-.25],['f_herring',-.1,.5,.2]])if(GEO[id])p.push(pt(GEO[id],null,[x,1.11,.02],[0,ry,0],[s,s,s]));
 p.push(pt(cyl(.2,.17,.32,16),0x4a8fd6,[.8,1.14,0]),pt(cyl(.21,.21,.04,16),0xe9ecef,[.8,1.31,0]),pt(lkRb(.36,.06,.3,.03,.02),0xc9cdd2,[.35,1.02,.1]),pt(lkRb(.06,.2,.06,.02,.01),0xc9cdd2,[.35,1.15,.1]),pt(lkRb(.3,.03,.24,.02,.01),0xc9cdd2,[.35,1.27,.1]));
 const g=mg(p);lkSmooth(g,45);return g}
/* 낚시 캠프 안 닳은 땅(흙): 모닥불 둘레·문에서 판매대까지 길·데크 앞. world.js 지형 색에서 불러요 (0~1) */
/* 낚시 캠프 안 닳은 땅(흙)과 징검돌 길: 문 → 마당 → 툇마루(PLWORN), 갈래 → 데크 동쪽 계단(PLWORN2), 마당 → 북쪽 잔교(PLWORN3), 마당 → 훈제실(PLWORN4) */
const PLWORN=[[-1,11.4],[-1.2,9.4],[-2.2,7.4],[-4.6,6.0],[-7.6,5.0],[-10.6,4.0],[-13.9,3.4]],PLWORN2=[[-7.6,5.0],[-9.4,2.6],[-10.5,.4],[-10.7,-2.6]],PLWORN3=[[.6,-2.0],[.2,-5.5],[.8,-9.5],[1.9,-14],[2.7,-18.5],[3,-21.6]],PLWORN4=[[1.8,2.0],[4.6,1.6],[7.6,.5],[10.2,-.9],[11.8,-2.6]];
function plSegD(px,pz,L){let m=9;for(let i=0;i<L.length-1;i++){const [ax,az]=L[i],[bx,bz]=L[i+1],dx=bx-ax,dz=bz-az,t=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz),0,1);m=Math.min(m,Math.hypot(px-ax-dx*t,pz-az-dz*t))}return m}
function plWorn(fx,fz){if(fx<-26||fx>20||fz<-26||fz>14)return 0;const n=noise(fx*.6+3,fz*.6+9,77),F=FCAMP;
 let w=(1-sm(2.2,4.4,Math.hypot(fx-F.fire[0],fz-F.fire[1])))*.95;w=Math.max(w,(1-sm(.5,2.1,Math.min(plSegD(fx,fz,PLWORN),plSegD(fx,fz,PLWORN2),plSegD(fx,fz,PLWORN3),plSegD(fx,fz,PLWORN4))))*.75);
 w=Math.max(w,(1-sm(0,2.6,Math.max(Math.abs(fx+14.6)-4.6,0)+Math.max(fz-2.5,0)+Math.max(1-fz,0)))*.55);
 w=Math.max(w,(1-sm(.3,2.4,Math.max(Math.abs(fx-F.smoke[0])-1.6,0)+Math.max(Math.abs(fz-F.smoke[1]-.4)-1.4,0)))*.7,(1-sm(.3,2.4,Math.max(Math.abs(fx+3.4)-2,0)+Math.max(Math.abs(fz+16.4)-1,0)))*.6);return clamp(w*(.75+n*.5),0,1)}
/* 특수 보급지 경사로 아래 흙길 */
function plWornSP(ex,ez){const S=SPSUP,R=S.rp;if(ex<R.x0-14||ex>R.x0+4||ez<S.AZ-1||ez>S.AZ+14)return 0;const d=plSegD(ex,ez,[[R.x0+1.2,S.AZ+2.0],[R.x0-2.2,S.AZ+3.2],[R.x0-5.6,S.AZ+5.6],[R.x0-9.5,S.AZ+9.5]]);return clamp((1-sm(.6,2.4,d))*.8*(.75+noise(ex*.6,ez*.6,79)*.5),0,1)}
function plWornAt(x,z){return Math.max(plWorn(x-FISHISLE.x,z-FISHISLE.z),plWornSP(x-SPSUP.x,z-SPSUP.z))}
/* ---- 9차 낚시 캠프 소품 모델 ---- */
/* 훈제실: 짙은 판자 벽 셋 + 앞은 트임, 한쪽으로 기운 함석지붕, 굴뚝, 안에 걸린 생선·난로(빛남), 간판 */
/* 낚시 도감 게시판(캔버스 그림): 도감의 물고기 10종 그림자 + 이름, 테두리 색 = 등급 */
/* 피크닉 탁자 + 파랑·흰 줄무늬 파라솔 */
/* 꽃 화분 상자 */
/* 배 고치는 곳: 나무 받침 둘 + 뒤집힌 작은 배 + 노·페인트 통·공구 상자 */
/* 통발 더미: 초록 그물 상자 셋 + 주황 부표 */
/* 빨랫줄: 기둥 둘 + 줄 + 노란 비옷·수건 */
/* 장작 더미 + 그루터기에 꽂힌 손도끼 */
/* 줄 전구: [[a,b],…] 지역 좌표 → 줄 + 전구(빛남) + 밤 불빛 */


/* ---------- 놓기 ---------- */
function buildPlaces(){plGeoParts();try{plCrater()}catch(e){console.error('특수 보급지 만들기 실패',e)}}
{const _bp=buildPorts;buildPorts=function(){_bp();try{buildPlaces()}catch(e){console.error('특별한 곳 만들기 실패',e)}}}   /* 항구 소품 모델(그물·가로등·배)이 생긴 뒤에 */

/* ---------- 철조망 문: 누르면 열리고 4초 뒤(문 안에 아무도 없으면) 닫혀요 ---------- */


   /* chat.js는 이 파일보다 늦게 읽혀서, 처음 쓸 때 붙여요 */



/* ---------- 라벨·상호작용·특수 보급 ---------- */
{const _sl=sLabel;sLabel=function(s){if(/^(iblk|pb_)/.test(s.t)||s.t==='spbeacon')return null;
  const d=sdef(s);if(d.loot===4)return S.looted[s.li]&&S.day-S.looted[s.li]<d.cd?null:'열기';return _sl(s)}}
const SPLOOT=()=>{const g={};const add=(k,n)=>g[k]=(g[k]||0)+n;add('coin',400+(Math.random()*600|0));add(pick(['rifle','ar','burst','smg','sniper','shotgun']),1);add('ammoS',40);add('grenade',1+(Math.random()<.4?1:0));add('powder',6);add('bandage',2);add('can',2);return g};
{const _ia=interact;interact=function(){const t=target;if(t&&t.k==='s'){const s=t.s,d=sdef(s);
  if(d.loot===4){if(!inp.actEdge)return;if(S.looted[s.li]&&S.day-S.looted[s.li]<d.cd)return;S.looted[s.li]=S.day;P.a.play('PickUp',{once:1,lock:.5,force:1});const got=lootGen(s);let i=0;
   for(const k in got){if(ITEMS[k]&&ITEMS[k].one&&invN(k)){give('scrap',8);ftext(s.x,groundY(s.x,s.z)+2.4+i++*.6,s.z,'+8 고철','#ffe08a');continue}give(k,got[k]);ftext(s.x,groundY(s.x,s.z)+2.4+i++*.6,s.z,`+${got[k]} ${k==='coin'?'동전':ITEMS[k].n}`,'#ffd27a')}
   if(s.m&&s.m.children[0])s.m.children[0].geometry=GEO[d.og];if(s.lk&&s.lk.parts.glow)s.lk.parts.glow.visible=false;jingle([659,880,1175]);toast('⭐ 특수 보급을 열었어요!');hudDirty=true;return}}
 return _ia()}}

/* ---------- 설치 금지 구역 ---------- */
if(typeof NOB_N!=='undefined')Object.assign(NOB_N,{sp:'특수 보급지'});
{const _bn=buildNoBuild;buildNoBuild=function(){_bn();NOB.push({k:'sp',x:SPSUP.x-.5,z:SPSUP.z+1.5,r:22})}}

