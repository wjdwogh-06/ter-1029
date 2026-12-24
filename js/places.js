'use strict';
/* ===== 특별한 곳 (기획자 요청 7·8차) =====
   1) 까마귀섬 낚시섬(FISHISLE 둘레, 메모1 x=137 z=135): 바닷가 낚시 캠프. 땅 모양 따라 굽은 흰 철조망(양 끝은 바닷물까지) + 앞쪽 철조망 문
      (누르면 열리고 4초 뒤 닫힘, 지금은 누구나) + 나무 데크·바다로 뻗은 잔교·묶인 배 + 판자 낚시 오두막 + 판매대 뒤 낚시섬 주인 + 덕장·그물·생선 상자
      + 모닥불과 통나무 의자 + 징검돌 길 + 줄 전구. 나중에 '낚시 도감을 다 채우면 들어오는 곳'이 될 자리
   2) 물개섬 특수 보급지(SPSUP, x=718 z=849): 층층이 쌓인 바위 절벽 언덕. 앞 흙 경사로로 올라가서, 안쪽 돌계단으로 파인 분지로 내려가면 특수 보급.
   땅(분지 파기·둘레 다지기)과 걷는 높이(spSurf)는 core.js, 여기서는 모양(메시)·벽·구조물·문·주인 */
const PLACES=[];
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

{const _bp=buildPorts;buildPorts=function(){_bp();plGeoParts()}}   /* 항구 소품 모델이 생긴 뒤에 */

/* ---------- 라벨·상호작용·특수 보급 ---------- */
{const _sl=sLabel;sLabel=function(s){if(/^(iblk|pb_)/.test(s.t)||s.t==='spbeacon')return null;
  const d=sdef(s);if(d.loot===4)return S.looted[s.li]&&S.day-S.looted[s.li]<d.cd?null:'열기';return _sl(s)}}
