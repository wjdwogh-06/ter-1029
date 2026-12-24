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
 for(const S2 of SUPS){if(!S2.cr||!S2.cr.length||S2.i===6||S2.i===3)continue;const T=SPT[SP_THEME[S2.i]%SPT.length];if(T&&T.wh)continue;const F=SPF.find(f=>f.i===S2.i);if(!F)continue;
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

/* ========== ⑥ 제련기 ========== */
const SM95={T:300e3,cap:20,fuel:{fuel:3,coal:2},ore:{ore_iron:'bar_iron',ore_gold:'bar_gold',ore_silver:'bar_silver',copper:'bar_copper',ore_ti:'bar_ti',coal:'bar_coal'},n:2,cur:null};
BUILDS.smelter={n:'제련기',g:'r95_smelter',s:1,bx:.9,bz:.72,hp:HP95,c:{stone:14,ore_iron:3},kit:'kit_smelter',d:'석탄·기름을 넣고 광석을 녹여 주괴를 만들어요. 내 구역(텐트·집) 안, 밖에만 놓아요'};
ITEMS.kit_smelter={n:'제련기',ic:'r95_smelter',ty:'kit',b:'smelter',p:2500,d:'광석 하나를 5분에 주괴 둘로. 연료: 기름 1통 = 광석 3개, 석탄 1개 = 광석 2개. 내 구역 안 밖에만 놓아요 (가격 임시)'};
{const _zw=zoneWhy;zoneWhy=function(t,x,z,r,R0){const w=_zw.apply(this,arguments);if(w||t!=='smelter')return w;if(INT.on)return'제련기는 집 안에는 놓을 수 없어요. 밖에 놓아요';
  for(const h of structs)if(isZoneT(h.t)&&h.own&&!h.in&&zoneIn(zoneRect(h.x,h.z,h.r,h.t),x,z,0))return'';return'제련기는 내 구역(내 텐트·집 둘레) 안에만 놓을 수 있어요'}}
const sm95Key=s=>Math.round(s.x*10)+','+Math.round(s.z*10);
function sm95St(s){if(!S.sm95)S.sm95={};const k=sm95Key(s);return S.sm95[k]||(S.sm95[k]={fu:0,q:[],t0:0,out:{}})}
function sm95Run(st,now){let ch=0;for(let g=0;g<200;g++){if(!st.q.length){st.t0=0;break}
  if(!st.t0){if(st.fu<1)break;st.fu--;st.t0=now;ch=1;continue}
  if(now<st.t0+SM95.T)break;const ore=st.q.shift(),bar=SM95.ore[ore];st.out[bar]=(st.out[bar]||0)+SM95.n;ch=1;const end=st.t0+SM95.T;st.t0=0;
  if(st.q.length&&st.fu>=1){st.fu--;st.t0=end}}return ch}
function sm95Tick(){if(!S||!S.sm95||mode!=='play')return;const now=Date.now();let ch=0;for(const k in S.sm95)if(sm95Run(S.sm95[k],now))ch=1;
 for(const s of structs)if(s.t==='smelter'&&s.m){const st=S.sm95[sm95Key(s)],on=!!(st&&st.t0);const f=s.m.getObjectByName&&s.m.userData.fire95;if(f)f.visible=on}
 if(ch&&panel==='smelt95')renderPanel()}
setInterval(()=>{try{sm95Tick()}catch(e){console.error('95차 제련기',e)}},1000);
const sm95Fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+'분 '+String(s%60).padStart(2,'0')+'초'};
function sm95Html(){const s=SM95.cur,st=sm95St(s),now=Date.now();sm95Run(st,now);
 const cur=st.q.length&&st.t0?`<div class="row"><div class="tx">🔥 녹이는 중: ${ITEMS[st.q[0]].n}<small>${sm95Fmt(st.t0+SM95.T-now)} 뒤 ${ITEMS[SM95.ore[st.q[0]]].n} ×${SM95.n}</small></div></div>`:
  `<div class="row"><div class="tx">${st.q.length?'⛽ 연료가 없어서 멈췄어요':'광석을 넣으면 녹이기 시작해요'}<small>광석 하나 = 5분 · 주괴 ${SM95.n}개</small></div></div>`;
 const fuelRow=`<div class="row"><div class="tx">⛽ 연료 · 광석 ${st.fu}개 녹일 만큼<small>기름 1통 = 광석 3개 · 석탄 1개 = 광석 2개</small></div>`+
  Object.keys(SM95.fuel).map(id=>`<button class="btn g" data-a="sm95f" data-k="${id}" ${invN(id)>0?'':'disabled'}>${ITEMS[id].n} 넣기 (${invN(id)})</button>`).join('')+'</div>';
 const q=st.q.length?`<div style="font-size:12px;color:var(--mut);margin:2px 4px 6px">기다리는 광석 ${st.q.length}/${SM95.cap}: ${st.q.map(id=>ITEMS[id].n).join(' · ')}</div>`:'';
 const ores=Object.keys(SM95.ore).filter(id=>ITEMS[id]).map(id=>`<div class="row">${invIcon(id)}<div class="tx">${ITEMS[id].n} ×${invN(id)}<small>→ ${ITEMS[SM95.ore[id]].n} ×${SM95.n}</small></div><button class="btn g" data-a="sm95o" data-k="${id}" data-n="1" ${invN(id)>0&&st.q.length<SM95.cap?'':'disabled'}>1개</button><button class="btn" data-a="sm95o" data-k="${id}" data-n="all" ${invN(id)>0&&st.q.length<SM95.cap?'':'disabled'}>전부</button></div>`).join('');
 const outN=Object.values(st.out).reduce((a,b)=>a+b,0),out=`<div class="row"><div class="tx">📦 다 된 주괴<small>${outN?Object.entries(st.out).map(([k,n])=>ITEMS[k].n+' ×'+n).join(' · '):'아직 없어요'}</small></div><button class="btn" data-a="sm95c" ${outN?'':'disabled'}>꺼내기</button></div>`;
 return cur+fuelRow+q+`<div class="sec">넣을 광석</div>`+ores+out}
function sm95Act(a,b){const s=SM95.cur;if(!s)return;const st=sm95St(s);
 if(a==='sm95f'){const id=b.dataset.k;if(!take(id,1))return;st.fu+=SM95.fuel[id];sfx(300,.12,'sawtooth',.03,.4);toast(`⛽ ${ITEMS[id].n}을(를) 넣었어요 · 광석 ${SM95.fuel[id]}개분`)}
 else if(a==='sm95o'){const id=b.dataset.k,n=b.dataset.n==='all'?Math.min(invN(id),SM95.cap-st.q.length):1;if(n<=0)return;take(id,n);for(let i=0;i<n;i++)st.q.push(id);sfx(420,.06);if(!st.fu)toast('연료(석탄·기름)를 넣어야 녹이기 시작해요')}
 else if(a==='sm95c'){const items=Object.assign({},st.out);if(typeof bagFits==='function'&&!bagFits(items)){toast('가방이 꽉 찼어요');return}for(const k in items)give(k,items[k]);st.out={};sfx(760,.07);toast('주괴를 꺼냈어요')}
 sm95Run(st,Date.now());hudDirty=true;if(typeof save==='function')save();renderPanel()}
{const _rp=renderPanel;renderPanel=function(){if(panel==='smelt95'){if($('ptabs'))$('ptabs').innerHTML='<div class="tab on">🔥 제련기</div>';const b=$('pbody');b.innerHTML=sm95Html();b.querySelectorAll('[data-a^=sm95]').forEach(x=>x.onclick=()=>sm95Act(x.dataset.a,x));return}
  const r=_rp.apply(this,arguments);if(panel==='bag'&&$('ptabs')&&!$('ptabs').querySelector('[data-a=demo95]'))$('ptabs').insertAdjacentHTML('beforeend','<div class="tab" data-a="demo95" style="background:#c9573f;color:#fff">🔨 철거</div>');return r}}
{const _sl=sLabel;sLabel=function(s){if(s&&s.t==='smelter'){const st=S.sm95&&S.sm95[sm95Key(s)];return st&&st.t0?'🔥 제련 중':'🔥 제련기'}return _sl.apply(this,arguments)}}
{const _it=interact;interact=function(){const t=target;if(t&&t.k==='s'&&t.s&&t.s.t==='smelter'){if(inp.actEdge){SM95.cur=t.s;openPanel('smelt95');sfx(520,.05)}return}return _it.apply(this,arguments)}}
/* 제련기를 치우면 안에 든 것(연료는 석탄으로, 광석·주괴)은 같이 돌려줘요 */
{const _rs=removeStruct;removeStruct=function(s){if(s&&s.t==='smelter'&&S&&S.sm95&&R95.demo){const k=sm95Key(s),st=S.sm95[k];if(st){const it={};for(const id of st.q)it[id]=(it[id]||0)+1;for(const b in st.out)it[b]=(it[b]||0)+st.out[b];
  if(st.t0)it[st.q[0]]=it[st.q[0]];if(st.fu>0)it.coal=(it.coal||0)+Math.ceil(st.fu/2);for(const id in it)if(it[id]>0)give(id,it[id]);delete S.sm95[k]}}return _rs.apply(this,arguments)}}
function r95SmelterGeo(){const p=[],ST=[0x9a958b,0x8b867c,0xa8a297,0x7e796f],DK=0x3b3530,IRON=0x4c5058,RUST=0xa45a34,WD=0xa8743f,GL=0xff8a2a;
 /* 돌 받침 + 둥근 돌 몸통(층층이 쌓은 돌) */
 p.push(pt(lkRb(1.7,.28,1.36,.08,.04),0x6f6a62,[0,.14,0]));
 for(let r=0;r<6;r++){const y=.36+r*.27,w=1.5-r*.07,n=5;for(let k=0;k<n;k++){const x=-w/2+(k+.5+(r%2?.5:0)-.25)*w/n;if(Math.abs(x)>w/2)continue;p.push(pt(lkRb(w/n-.03,.24,1.18-r*.05,.06,.03),ST[(r*3+k)%4],[x,y,0]))}}
 p.push(pt(lkRb(1.12,.18,.96,.06,.03),0x5f5a52,[0,2.0,0]));
 /* 앞 아궁이(아치) + 불빛 자리 */
 p.push(pt(lkRb(.66,.62,.1,.05,.03),DK,[0,.72,.62]),pt(new THREE.CylinderGeometry(.33,.33,.1,16,1,false,0,Math.PI),DK,[0,1.03,.62],[Math.PI/2,0,Math.PI/2]));
 for(let k=0;k<7;k++){const a=k/6*Math.PI;p.push(pt(lkRb(.16,.12,.14,.03,.02),0xc3b9a8,[Math.cos(a)*.42,1.03+Math.sin(a)*.42,.66],[0,0,a-Math.PI/2]))}
 p.push(pt(lkRb(.8,.08,.3,.03,.02),IRON,[0,.42,.72]));
 /* 쇠 갓 + 굴뚝 */
 p.push(pt(cone(.62,.5,8),IRON,[0,2.34,0]),pt(cyl(.16,.18,1.1,10),IRON,[.05,2.95,-.05]),pt(cyl(.21,.21,.08,10),0x2c2f35,[.05,3.5,-.05]),pt(cyl(.2,.2,.06,10),RUST,[.05,2.62,-.05]));
 /* 옆 광석 깔때기(나무 통) */
 p.push(pt(lkRb(.5,.5,.5,.05,.03),WD,[-1.0,1.55,0],[0,0,-.25]),pt(lkRb(.56,.08,.56,.03,.02),0x7a5230,[-1.06,1.82,0],[0,0,-.25]));
 for(const [x,z,c] of[[-1.1,.08,0x8d4a2a],[-.98,-.1,0x2d2d32],[-1.06,-.04,0xc87a3c],[-1.0,.12,0xa7b8c8]])p.push(pt(ico(.09,0),c,[x,1.86,z]));
 p.push(pt(lkRb(.14,.6,.14,.03,.02),WD,[-1.0,.9,.2]),pt(lkRb(.14,.6,.14,.03,.02),WD,[-1.0,.9,-.2]));
 /* 앞 주괴 받침(쇠 쟁반 + 주괴) */
 p.push(pt(lkRb(.7,.06,.36,.03,.02),IRON,[.86,.62,.42]),pt(lkRb(.08,.56,.08,.02,.01),IRON,[.86,.3,.42]));
 for(const [x,c] of[[.72,0xd7a643],[.86,0xb0b4ba],[1.0,0xc87a3c]])p.push(pt(lkRb(.12,.07,.22,.03,.015),c,[x,.69,.42]));
 const g=mg(p);return g}
function r95FireGeo(){return mg([pt(lkRb(.5,.36,.06,.05,.03),0xff7a20,[0,.78,.62]),pt(new THREE.CylinderGeometry(.24,.24,.06,14,1,false,0,Math.PI),0xffb33a,[0,1.0,.63],[Math.PI/2,0,Math.PI/2])])}
{const _lb=lkBuildGeo;lkBuildGeo=function(){const r=_lb.apply(this,arguments);try{const g=r95SmelterGeo();lkSmooth(g,40);try{lkAO(g,.5,1)}catch(e){}GEO.r95_smelter=g;GEO.r95_fire=r95FireGeo()}catch(e){console.error('95차 제련기 모양',e)}return r}}
{const _as=addStruct;addStruct=function(o){const s=_as.apply(this,arguments);if(s&&s.t==='smelter'&&s.m&&GEO.r95_fire&&!s.m.userData.fire95){const f=new THREE.Mesh(GEO.r95_fire,new THREE.MeshBasicMaterial({vertexColors:true}));f.visible=false;s.m.add(f);s.m.userData.fire95=f}return s}}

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

/* ④ 겨울 특수 보급지(절벽 분지): 보이지 않는 벽 중 양쪽 높이 차가 0.45m 안 되는 부분(계단 아래쪽 앞·계단 꼭대기 옆·경사로 시작·경사로 꼭대기 옆)은
   걸어서 오르내릴 수 있는 높이라 벽을 걷어 내요. 높이 차가 큰 곳(절벽·테두리)만 벽을 남겨요(올라가기 막힘은 STEP_UP이 그대로 맡아요). */
const CW95={dy:.45,n:13,cut:[],kept:0};
function cw95Trim(){if(typeof SPSUP==='undefined'||typeof PLB!=='function')return;const X=SPSUP.x,Z=SPSUP.z;
 const L=structs.filter(s=>Math.hypot(s.x-X,s.z-Z)<24&&(s.t==='iblk'||(/^pb_/.test(s.t)&&DECO[s.t].bz>.39&&DECO[s.t].bz<.41&&DECO[s.t].bx>.5)));
 for(const s of L){const d=DECO[s.t],bx=d.bx,bz=d.bz,c=Math.cos(s.r),sn=Math.sin(s.r),W=(lx,lz)=>[s.x+lx*c+lz*sn,s.z-lx*sn+lz*c];
  const need=[];for(let i=0;i<CW95.n;i++){const u=-1+2*i/(CW95.n-1),a=W(u*bx,bz+.5),b=W(u*bx,-bz-.5);need.push(Math.abs(stepY(a[0],a[1])-stepY(b[0],b[1]))>=CW95.dy)}
  if(need.every(v=>v)){CW95.kept++;continue}
  removeStruct(s);CW95.cut.push([+(s.x-X).toFixed(1),+(s.z-Z).toFixed(1)]);
  let i=0;while(i<CW95.n){if(!need[i]){i++;continue}let j=i;while(j+1<CW95.n&&need[j+1])j++;
   const step=2*bx/(CW95.n-1),u0=-bx+i*step-step/2,u1=-bx+j*step+step/2,a0=Math.max(-bx,u0),a1=Math.min(bx,u1),hl=(a1-a0)/2;
   if(hl>.08){const m=W((a0+a1)/2,0);addStruct({t:PLB(hl,bz),x:m[0],z:m[1],r:s.r,hp:1e9})}i=j+1}}}
{const _pc=plCrater;plCrater=function(){const r=_pc.apply(this,arguments);try{cw95Trim()}catch(e){console.error('95차 분지 벽 다듬기',e)}return r}}
