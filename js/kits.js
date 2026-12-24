'use strict';
/* ===== 내 집 구축에 쓰는 설치물 · 가방 (111차: 제작·꾸미기를 없애고 남긴 것) =====
   설치물은 모두 자판기에서 키트로 사고, 가방에서 눌러 놓아요. 철거하면 키트가 돌아와요. */
BUILDS.gate_wood=lkDefOf('gate_wood');Object.assign(BUILDS.wall,{n:'돌 울타리'});Object.assign(BUILDS.gate,{n:'돌 울타리 문'});
const KIT_OF={land_home:['phouse','일반 집 땅문서'],land_farm:['pfarm','농사 기지 땅문서'],land_fort:['pfort','전투 기지 땅문서'],kit_field:['field','밭'],kit_fence:['fence','나무 울타리'],kit_gwood:['gate_wood','나무 울타리 문'],kit_wall:['wall','돌 울타리'],kit_gate:['gate','돌 울타리 문'],kit_fire:['fire','모닥불'],kit_gen:['gen','발전기'],turret_auto:['turret','자동 포탑']};
for(const k in KIT_OF){const [b,n]=KIT_OF[k];ITEMS[k]={n,ic:'',ty:'kit',b,d:''};BUILDS[b].kit=k;if(!isZoneT(b))BUILDS[b].n=n}
{const _mi=makeIcons;makeIcons=function(){for(const k in KIT_OF){const b=BUILDS[KIT_OF[k][0]];ITEMS[k].ic=b.ic||b.g}return _mi.apply(this,arguments)}}
ITEMS.bag_travel={n:'여행용 가방',ic:'dc_bag_travel',ty:'res',eq:'bag',one:1,p:2500,d:'가방 칸에 끼면 10칸 늘어나요(20 → 30칸)'};

/* ---------- 딱 붙이기(자석 맞춤): 울타리끼리 모서리가 맞닿게 ---------- */
const DC={snap:.9};
function dcSnap(b,pr){let best=null,bd=1e9;const rin=!!pr.in;
 for(const s of structs){const q=BUILDS[s.t];if(!q||q.grid||isZoneT(s.t)||!!s.in!==rin)continue;if(rin&&s.hk!==curHK())continue;if(!!q.floor!==!!b.floor)continue;
  if(Math.abs(((s.r||0)-(pr.r||0)+Math.PI*3)%(Math.PI*2)-Math.PI)>.01)continue;
  const c=Math.cos(s.r||0),sn=Math.sin(s.r||0),dx=pr.x-s.x,dz=pr.z-s.z,lx=dx*c-dz*sn,lz=dx*sn+dz*c,ex=b.bx+q.bx,ez=b.bz+q.bz;if(Math.abs(lx)>ex+DC.snap||Math.abs(lz)>ez+DC.snap)continue;
  const al=(v,e1,e2)=>{if(Math.abs(v)<.2)return 0;for(const t of[e1-e2,e2-e1])if(Math.abs(v-t)<.2)return t;return v};   /* 가운데 맞춤 → 끝 맞춤 */
  const cand=[];if(Math.abs(lz)<ez-.02&&Math.abs(Math.abs(lx)-ex)<DC.snap)cand.push([Math.sign(lx||1)*ex,al(lz,b.bz,q.bz)]);
  if(Math.abs(lx)<ex-.02&&Math.abs(Math.abs(lz)-ez)<DC.snap)cand.push([al(lx,b.bx,q.bx),Math.sign(lz||1)*ez]);
  for(const [nx,nz] of cand){const m=Math.hypot(nx-lx,nz-lz);if(m<bd&&m>1e-4){bd=m;best={x:s.x+nx*c+nz*sn,z:s.z-nx*sn+nz*c}}}}
 return best}
{const _g=ghostPos;ghostPos=function(){const pr=_g.apply(this,arguments);const b=BUILDS[bmode];if(!b||b.grid||b.water||b.wall||isZoneT(bmode)||bmode==='demo')return pr;   /* 63차: 액자(wall)는 js/frames.js가 벽·구조물 면에 붙여요 */
 let sn=dcSnap(b,pr);if(!sn)return pr;const sv=[BPIN.on,BPIN.x,BPIN.z];BPIN.on=true;BPIN.x=sn.x;BPIN.z=sn.z;
 try{const p2=_g.apply(this,arguments);return p2.ok||!pr.ok?Object.assign(p2,{snap:1}):pr}finally{BPIN.on=sv[0];BPIN.x=sv[1];BPIN.z=sv[2]}}}


/* ---------- 가방 칸 수 ---------- */
/* ---------------- 여행용 가방: 가방 칸에 끼면 인벤 20 → 30칸 ---------------- */
const DC_BAG={base:20,add:{bag_travel:10}};
function dcBagSync(){const k=typeof eqGet==='function'&&S&&S.eq?eqGet('bag'):null,n=DC_BAG.base+((k&&DC_BAG.add[k])||0);if(BAG_N!==n){BAG_N=n;hudDirty=true;if(panel==='bag'||panel==='box')try{renderPanel()}catch(e){}}}
{const _s=eqSet;eqSet=function(slot,id){const r=_s.apply(this,arguments);dcBagSync();return r}}
{const _o=eqOff;eqOff=function(slot){if(slot==='bag'){const k=eqGet('bag');if(k&&DC_BAG.add[k]&&bagList().length+1>DC_BAG.base){toast(`🎒 가방을 빼면 ${DC_BAG.base}칸이 돼요 — 먼저 ${bagList().length+1-DC_BAG.base}칸을 비워요`);sfx(240,.06,'square',.03);return}}const r=_o.apply(this,arguments);dcBagSync();return r}}
{const _us=updStats;updStats=function(dt){const r=_us.apply(this,arguments);dcBagSync();return r}}

/* 여행용 가방 모양 */
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg.apply(this,arguments);const put=(k,p,sm=40)=>{const g=mg(p);lkSmooth(g,sm);g.computeBoundingSphere();GEO[k]=g},R=(w,h,d,c,p,r,cr=.03,bv=.016)=>pt(lkRb(w,h,d,cr,bv),c,p,r),
 CY=(rt,rb,h,c,p,r,sc,n=18)=>pt(cyl(rt,rb,h,n),c,p,r,sc),TO=(Rr,t,c,p,r,sc)=>pt(new THREE.TorusGeometry(Rr,t,8,28),c,p,r,sc);
 {const GR=0x5f8f5a,GD=0x4c7a48,TN=0xd9b47a,TD=0xb8925a,p=[R(.48,.6,.3,GR,[0,.32,0],0,.1,.06),R(.36,.26,.08,GD,[0,.22,.17],0,.06,.03),R(.5,.18,.33,GD,[0,.58,.01],[-.08,0,0],.07,.04)];
  for(const s of[1,-1])p.push(R(.06,.42,.03,TN,[s*.11,.42,.17],[.05,0,0],.01,.006),R(.06,.04,.035,0xc9a86a,[s*.11,.36,.19],0,.008,.005),R(.1,.2,.1,GD,[s*.27,.2,0],0,.04,.02),R(.04,.5,.03,TD,[s*.13,.35,-.17],0,.01,.006));
  p.push(CY(.1,.1,.5,0xe0533f,[0,.75,-.02],[0,0,Math.PI/2],undefined,18),CY(.102,.102,.06,0xf7f0e3,[-.12,.75,-.02],[0,0,Math.PI/2],undefined,18),CY(.102,.102,.06,0xf7f0e3,[.12,.75,-.02],[0,0,Math.PI/2],undefined,18));
  for(const s of[1,-1])p.push(TO(.105,.012,TD,[s*.2,.75,-.02],[0,Math.PI/2,0]));p.push(TO(.06,.014,TD,[0,.64,-.12],[0,0,0],[1,.7,1]));put('dc_bag_travel',p)}}}
