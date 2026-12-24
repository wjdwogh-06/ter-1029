/* 95차(디자인 — 기획자 요청으로 규칙 일, 11-29 18:39)
   ① 총알이 잘 보이게(굵고 느리게 날아가는 탄 + 잠깐 남는 빛 줄 + 맞은 곳 불똥)  ② 총 쏘는 간격(core.js 95차)
   ③ 보급지 상자가 소품과 겹치면 빈 자리로 옮기기  ④ 겨울 분지 테두리 봉우리(sp82.js)
   ⑤ 총알은 나무·바위·구조물에 막혀요(관통 없음). 맵에 원래 있던 것은 안 부서지고, 플레이어가 놓은 설치물은 체력 300(포탑·텐트·집 빼고)
   ⑥ 제련기(석탄·기름 연료 · 광석 하나 = 주괴 둘 · 하나에 5분 · 내 구역 밖에만)  ⑦ 설치 격자 고르기
   ⑧ 철거 망치 없앰 → 가방 [🔨 철거] · 철거하면 그 자리에 보따리  ⑨ 모든 보따리는 3분 뒤 사라져요 */
const R95={};

/* ========== ① 총알 보이게 ========== */
const TR95={pool:[],mat:null,spark:[]};
function tr95Mesh(){if(!TR95.mat)TR95.mat=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
 let q=TR95.pool.find(q=>q.t<=0);if(!q){if(TR95.pool.length>=40)return null;const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),TR95.mat.clone());m.visible=false;m.renderOrder=6;scene.add(m);q={m,t:0,T:.2};TR95.pool.push(q)}return q}
function tr95Line(a,b,w=.05,T=.2,col=0xffd27a){const q=tr95Mesh();if(!q)return;const d=a.distanceTo(b);if(d<.05)return;q.m.position.copy(a).add(b).multiplyScalar(.5);q.m.lookAt(b);q.m.scale.set(w,w,d);q.m.material.color.setHex(col);q.m.material.opacity=.62;q.m.visible=true;q.t=T;q.T=T;q.w=w}
function tr95Tick(dt){for(const q of TR95.pool){if(q.t<=0)continue;q.t-=dt;const k=Math.max(0,q.t/q.T);q.m.material.opacity=.62*k;q.m.scale.x=q.m.scale.y=q.w*(.5+.5*k);if(q.t<=0)q.m.visible=false}}
if(typeof showShot==='function'){const _ss=showShot;showShot=function(actor,shot){const before=new Set(shotFX.streaks.filter(s=>s.mesh.visible));const r=_ss.apply(this,arguments);
  try{const bolt=shot.id==='crossbow',pel=shot.ends.length>1;for(const s of shotFX.streaks){if(!s.mesh.visible||before.has(s))continue;s.speed=bolt?42:95;s.length=bolt?.5:pel?1.2:3.2;s.width=bolt?.05:pel?.05:.075;s.mesh.material.color.setHex(bolt?0xa07850:0xfff0b0);s.mesh.renderOrder=6;R95.shot=[s.speed,s.length,s.width]}R95.shotN=(R95.shotN||0)+1;
   if(!bolt){const o=shotFX.origin;for(const e of shot.ends){tr95Line(o,e,pel?.035:.05,pel?.16:.22);R95.sparkAt=e}}}catch(e){}
  return r}}
/* 포탑·멀리 있는 사람 총알(world.js 줄)도 더 굵고 오래 */
{const _tr=tracer;tracer=function(ax,ay,az,bx,by,bz){_tr.apply(this,arguments);try{tr95Line(new THREE.Vector3(ax,ay,az),new THREE.Vector3(bx,by,bz),.06,.2)}catch(e){}}}

/* ========== ⑤ 총알이 막혀요 ========== */
const SOLID95_SKIP=new Set(['dummy92','int_exit','ferry']);
function r95Solid(s){if(s.open||SOLID95_SKIP.has(s.t))return false;const d=sdef(s);if(!d||d.pass||d.floor)return false;if(!INT.on&&s.in)return false;if(INT.on&&!s.in)return false;return true}
function r95Block(ox,oz,dx,dz,range){const L=range,cand=[];
 for(const s of structs){const d=sdef(s);if(!d)continue;const rr=Math.max(d.bx||.3,d.bz||.3)*1.45+.3,rx=s.x-ox,rz=s.z-oz,t=rx*dx+rz*dz;if(t<-rr||t>L+rr)continue;if(Math.abs(rx*dz-rz*dx)>rr)continue;if(r95Solid(s))cand.push(s)}
 const out=INT.on;for(let t=.75;t<L;t+=.2){const x=ox+dx*t,z=oz+dz*t;
  if(!out){if(typeof mesaAt==='function'&&mesaAt(x,z,-.1))return{t,m:1,x,z};const cx=(x/CELL)|0,cz=(z/CELL)|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const o=objs.get((cz+j)*CN+cx+i);if(!o||o.re>0)continue;const rr=OBJT[o.t].r;if(rr&&(x-o.x)**2+(z-o.z)**2<(rr*.9)**2)return{t,o,x,z}}}
  for(const s of cand)if(inStruct(s,x,z,.03))return{t,s,x,z}}
 return null}
/* 플레이어가 놓은 설치물 체력 300(포탑·텐트·집·밭은 따로) */
const HP95=300;
const r95Breakable=s=>{const b=BUILDS[s.t];return !!b&&!isZoneT(s.t)&&!isHouseT(s.t)&&s.t!=='turret'&&!b.crop&&s.t!=='dummy92'&&!/^crop_/.test(s.t)};
for(const k in BUILDS){const b=BUILDS[k];if(isZoneT(k)||isHouseT(k))b.hp=1e9;else if(k!=='turret')b.hp=HP95}
{const _as=addStruct;addStruct=function(o){const s=_as.apply(this,arguments);if(s&&BUILDS[s.t]&&r95Breakable(s)&&!(s.hp>0&&s.hp<HP95))s.hp=HP95;return s}}
function r95HitStruct(s,dmg,x,z){const y=(s.m?s.m.position.y:hAt(x,z))+1;try{puff(x,y,z,0xb9a27a,4,.5)}catch(e){}
 if(!r95Breakable(s)||!(R95.shooting))return;if(s.own&&!(typeof DEV!=='undefined'&&DEV.on))return;   /* 내 것은 내가 쏴도 안 깎여요(관리자 모드에서는 시험으로 깎여요) */
 s.hp=(s.hp||HP95)-dmg;ftext(x,y+.6,z,'-'+Math.round(dmg),'#ffd2a0');
 if(s.hp<=0){try{puff(s.x,y,s.z,0x8a7a62,14,1.2)}catch(e){}sfx(140,.2,'sawtooth',.06,.4);toast(`💥 ${BUILDS[s.t].n}이(가) 부서졌어요`);removeStruct(s);if(typeof dressDirty==='function')try{dressDirty(s.x,s.z)}catch(e){}}}
{const _hs=hitscan;hitscan=function(ox,oz,dx,dz,range,dmg){let B=null;try{B=r95Block(ox,oz,dx,dz,range)}catch(e){}
  if(!B)return _hs.apply(this,arguments);const t=_hs.call(this,ox,oz,dx,dz,B.t,dmg);
  if(t>=B.t-1e-4){R95.lastBlock=B;if(B.s)r95HitStruct(B.s,dmg,B.x,B.z);else{const y=hAt(B.x,B.z)+1.1;try{puff(B.x,y,B.z,B.o&&B.o.t===3?0x9a9890:0x8a6a44,3,.35)}catch(e){}}}
  return t}}
{const _at=attack;attack=function(){R95.shooting=1;try{return _at.apply(this,arguments)}finally{R95.shooting=0}}}

/* ========== ③ 보급 상자가 소품과 겹치면 옮기기 ========== */
function r95Meshes(cx,cz,R,skip){const ms=[];scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.visible||!o.geometry||!o.geometry.attributes.position)return;let p=o;while(p){if(skip.has(p))return;p=p.parent}
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const bs=o.geometry.boundingSphere;if(!bs)return;o.updateWorldMatrix(true,false);const sc=Math.max(o.scale.x,o.scale.y,o.scale.z),r=bs.radius*sc;if(r>45)return;
  const c=bs.center.clone().applyMatrix4(o.matrixWorld);if(Math.hypot(c.x-cx,c.z-cz)<R+r)ms.push(o)});return ms}
const RC95=new THREE.Raycaster(),DN95=new THREE.Vector3(0,-1,0),V95=new THREE.Vector3();
function r95Occ(ms,x,z,y0,r,hx,hz){const c=Math.cos(r||0),sn=Math.sin(r||0);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const lx=a/3*hx,lz=b/3*hz,wx=x+lx*c+lz*sn,wz=z-lx*sn+lz*c;
  RC95.set(V95.set(wx,y0+4,wz),DN95);RC95.far=8;const h=RC95.intersectObjects(ms,false);for(const q of h)if(q.point.y>y0+.07&&q.point.y<y0+3.6)return true}return false}
function sup95Fix(){const crates=structs.filter(s=>s.t==='supply'||s.t==='chest'||s.t==='spsupply'),skip=new Set(crates.map(s=>s.m).filter(Boolean)),moved=[];
 for(const S2 of SUPS){if(!S2.cr||!S2.cr.length||S2.i===6)continue;const T=SPT[SP_THEME[S2.i]%SPT.length];if(T&&T.wh)continue;const F=SPF.find(f=>f.i===S2.i);if(!F)continue;
  const ms=r95Meshes(S2.x,S2.z,Math.max(F.hx,F.hz)+6,skip),y0=hAt(S2.x,S2.z),c=Math.cos(F.th),sn=Math.sin(F.th),m=F.m||1,W=(lx,lz)=>{lx*=m;return[S2.x+lx*c+lz*sn,S2.z-lx*sn+lz*c]};
  for(let k=0;k<S2.cr.length;k++){const o=S2.cr[k];if(!o||o.yo>0)continue;const d=sdef(o),hx=(d.bx||.45)+.5,hz=(d.bz||.45)+.5,oy=o.m?o.m.position.y:hAt(o.x,o.z);
   const ddx=o.x-S2.x,ddz=o.z-S2.z,lxo=ddx*c-ddz*sn,lzo=ddx*sn+ddz*c,inside=Math.abs(lxo)<(F.hx||7.4)-.9&&Math.abs(lzo)<(F.hz||7)-.9;   /* 울타리 밖에 놓인 상자도 안으로 */
   if(inside&&!r95Occ(ms,o.x,o.z,oy,o.r,hx,hz))continue;
   const hxF=(F.hx||7.4)-1.4,hzF=(F.hz||7)-1.4,C=[];for(let lx=-hxF;lx<=hxF+.01;lx+=.9)for(let lz=-hzF;lz<=hzF+.01;lz+=.9){if(Math.abs(lx)<2.1&&lz>hzF-3.0)continue;const [x,z]=W(lx,lz);C.push([x,z,dist(x,z,o.x,o.z)])}
   C.sort((a,b)=>a[2]-b[2]);let done=null;
   for(const [x,z] of C){const h=hAt(x,z);if(h<.5||Math.abs(h-y0)>.3||onDock(x,z))continue;if(S2.cr.some(q=>q!==o&&q&&Math.hypot(q.x-x,q.z-z)<1.75))continue;
    removeStruct(o);const bl=blocked(x,z,.8);if(bl!==null||r95Occ(ms,x,z,h,o.r,hx,hz)){structs.push(o);scene.add(o.m);continue}
    const n=addStruct({t:o.t,x,z,r:o.r,yo:o.yo||0});n.li=o.li;S2.cr[k]=n;done=n;break}
   moved.push([o.li,!!done])}}
 R95.moved=moved;return moved}
{const _bs=buildSupply;buildSupply=function(){const r=_bs.apply(this,arguments);try{sup95Fix()}catch(e){console.error('95차 보급 상자 옮기기',e)}return r}}

/* ========== ⑦ 설치 격자 ========== */
const GRID95=[0,.5,1,2];let grid95=0;try{grid95=+localStorage.getItem('frontisle_grid95')||0}catch(e){}
{const _gp=ghostPos;ghostPos=function(){const b=BUILDS[bmode];if(!grid95||!b||b.grid||bmode==='demo')return _gp.apply(this,arguments);
  const d=Math.max(b.bx,b.bz)+1.6,on=BPIN.on,ox=BPIN.x,oz=BPIN.z;let x=on?BPIN.x:P.x+Math.sin(P.rot)*d,z=on?BPIN.z:P.z+Math.cos(P.rot)*d;
  if(INT.on){x=INT.x+Math.round((x-INT.x)/grid95)*grid95;z=INT.z+Math.round((z-INT.z)/grid95)*grid95}else{x=Math.round(x/grid95)*grid95;z=Math.round(z/grid95)*grid95}
  BPIN.on=true;BPIN.x=x;BPIN.z=z;try{return _gp.apply(this,arguments)}finally{BPIN.on=on;BPIN.x=ox;BPIN.z=oz}}}
{const _bu=buildUI;buildUI=function(){_bu.apply(this,arguments);const b=$('bbar');if(!bmode||!b)return;
  if(bmode==='demo'){const sp=b.querySelector('span');if(sp)sp.textContent='🔨 철거할 내 물건을 누르면 그 자리에 보따리가 돼요';return}
  const x=b.querySelector('[data-b="x"]');const h=`<button class="btn g" data-b="grid95">▦ 격자 ${grid95?grid95+'m':'끔'}</button>`;if(x)x.insertAdjacentHTML('beforebegin',h);else b.insertAdjacentHTML('beforeend',h)}}
$('bbar').addEventListener('click',e=>{const t=e.target.closest('[data-b="grid95"]');if(!t)return;e.stopPropagation();const i=GRID95.indexOf(grid95);grid95=GRID95[(i+1)%GRID95.length];try{localStorage.setItem('frontisle_grid95',grid95)}catch(x){}sfx(560,.04);toast(grid95?`▦ ${grid95}m 칸에 맞춰 놓아요`:'▦ 격자 없이 놓아요');buildUI()},true);

/* ========== ⑧ 철거 망치 없앰 · 가방 [🔨 철거] · 철거하면 보따리 ========== */
if(ITEMS.dhammer){delete ITEMS.dhammer;REMOVED.n.dhammer='철거 망치'}delete WEAP.dhammer;
$('ptabs').addEventListener('click',e=>{const t=e.target.closest('[data-a="demo95"]');if(!t||panel!=='bag')return;e.stopPropagation();closePanel();setBuild('demo');sfx(420,.05);toast('🔨 철거: 내 물건을 누르면 그 자리에 보따리로 바뀌어요')},true);
{const _pb=placeBuild;placeBuild=function(){if(bmode!=='demo'||INT.on)return _pb.apply(this,arguments);
  const got={},_g=give,_r=removeStruct;let rem=null;R95.demo=1;
  give=function(id,n){if(id&&n>0){got[id]=(got[id]||0)+n;return true}return _g.apply(this,arguments)};removeStruct=function(s){if(!rem&&s&&structs.includes(s)&&!s.in)rem={x:s.x,z:s.z,t:s.t};return _r.apply(this,arguments)};
  let r;try{r=_pb.apply(this,arguments)}finally{give=_g;removeStruct=_r;R95.demo=0}
  if(Object.keys(got).length){if(rem&&typeof addDrop==='function'){addDrop(rem.x,rem.z,got);const d=drops[drops.length-1];if(d&&d.items===got){d.life=180;d.hold=0}toast('🔨 철거했어요 — 그 자리에 보따리가 생겼어요(3분 뒤 사라져요)')}else for(const id in got)_g(id,got[id])}
  return r}}

/* ========== ⑨ 보따리는 모두 3분 ========== */
const BND95=180;
{const _bk=bagSack;bagSack=function(){const n=drops.length,r=_bk.apply(this,arguments);for(let i=n;i<drops.length;i++)drops[i].life=BND95;return r}}
{const _ad=addDrop;addDrop=function(){const n=drops.length;const r=_ad.apply(this,arguments);for(let i=n;i<drops.length;i++)drops[i].life=BND95;return r}}
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);try{for(const d of drops)if(d.life!==BND95)d.life=BND95;tr95Tick(dt||0)}catch(e){}return r}}
