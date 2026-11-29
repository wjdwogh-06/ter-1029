/* ===== 96차(디자인 담당, 기획자 11-29 22:55 — 기획자 요청으로 규칙 일) =====
   롱빈터 자료를 다시 보고 고친 것(건설·전기·작업대·제련기·보급 방식). 이 파일은 index.html에서 r95.js 다음(tidy.js 앞)에 읽어요.
   ① 터치 상호작용: 조이스틱 말고 화면을 눌러도 바짝 붙은 대상과 상호작용(멀면 '더 가까이 가요'). 배(모터보트·카약)를 누르면 [타기]·[기름 넣기] 창.
   ② 창이 화면 밖으로 잘리지 않게(위아래 여백·보이는 영역 맞춤) · 랜덤 자판기·파란 자판기에 물고기·식물 안 나옴.
   ③ 건설: 화면을 누르면 미리보기만 그 자리로, 설치·철거는 오른쪽 조이스틱(🔨)으로만. 돌리기 45°씩 8방향(텐트·집은 정면·좌우 45°),
      격자 버튼 없애고 가까이 대면 딱 붙어요(붙이는 거리 0.9m).
   ④ 고급 작업대 [🔧 부착물] 탭: 총 칸 + 부착물 칸 → 붙이기(총마다 하나, 강화원석을 먼저 달면 전부 하나씩) · 칩을 누르면 떼기.
      효과: 레이저 = 조준하는 동안 빨간 줄 · 손잡이 = 탄퍼짐 절반 · 소음기 = 소리 작게 + 쏘는 간격 0.8배 · 조준경 = 사거리 1.2배.
   ⑤ 부적 없앰 · 거대 동굴게는 사냥 도감에서 빠지고, 잡을 때마다 버섯 밭 키트 · 30만 동전 · 강화원석 중 하나.
   ⑥ 도색 작업대: 내 장식·포탑 등을 페인트로 칠하기(가장 많이 차지하는 색 부분을 그 색으로, 음영은 그대로).
   ⑦ 구조물: 맞으면 위에 남은 체력, 1분 안 맞으면 3분에 걸쳐 다시 가득.
   ⑧ 발전기 하나 = 전력 40, 작업대 창에 구역 안 발전기 수·총 전력·전기 쓰는 것 목록.
   ⑨ 제련기 = 화로처럼 칸 셋(광석 칸 20개까지 한 종류 · 연료 칸 · 주괴 칸).
   ⑩ 새우 미끼 3분(입질 20% 빨리) · 지렁이 미끼 5분(영웅·전설 1.5배) — 가방에서 누르면 써요.
   ⑪ 보따리 = 삼베 자루 색 · 나무·바위 더 적게, 부수면 4~8개 · 보급 상자는 다 비우거나 연 지 1분이면 사라졌다가 다시 채워질 때 나타나요.
   ⑫ 작물은 굽지 않아요(구운 ○○ 없앰) · 딸기·칠리·아보카도·포도 삭제 · 맵의 식물 모두 없앰 · 3×3 텃밭 위에 심으면 20% 빨리 자라요.
   ⑬ 벽 분지 특수 보급지: 안쪽 가장자리 바위 줄·보이지 않는 벽을 없애 테두리에서 바로 뛰어내려 들어가요. */
const R96={};

/* ================= ① 터치 상호작용 ================= */
const TAP96={id:null,x:0,y:0,t:0,hintT:0};
function tap96Boat(t){return t&&t.k==='s'&&t.s&&(t.s.t==='mboat'||t.s.t==='kayak')?t.s:null}
function tap96(e){if(mode!=='play'||P.dead||busy||panel&&!sidePanel())return;
 if(typeof RIDE!=='undefined'&&RIDE.on&&RIDE.s){const p=scr(RIDE.s.x,1,RIDE.s.z);if(Math.hypot(p[0]-e.clientX,p[1]-e.clientY)<110*UIS){BOAT96.s=RIDE.s;openPanel('boat96');return}}
 const g=groundAt(e.clientX,e.clientY),t=g?tapThing(g[0],g[1]):null,tg=findTarget();
 let ok=tg&&(sameT(tg,t)||t&&t.k==='bag'&&tg.k==='bag');
 if(!ok&&tg){const y=tg.k==='s'?groundY(tg.x,tg.z)+.9:groundY(tg.x,tg.z)+.8,p=scr(tg.x,y,tg.z);if(p[2]&&Math.hypot(p[0]-e.clientX,p[1]-e.clientY)<70*UIS)ok=true}
 if(ok){const bs=tap96Boat(tg);if(bs){BOAT96.s=bs;openPanel('boat96');sfx(560,.04);return}
  target=tg;P.rot=Math.atan2(tg.x-P.x,tg.z-P.z)||P.rot;if(tg.k==='o'||tg.k==='pl')interact();else{inp.actEdge=true;interact();inp.actEdge=false}return}
 if(t){const bs=tap96Boat(t);if(bs&&dist(P.x,P.z,bs.x,bs.z)<4.2){BOAT96.s=bs;openPanel('boat96');return}farHint(t)}}
{const _th=touchHook;touchHook=function(type,e){
  if(type==='down'&&!bmode&&!(CRV.on&&DEV.on)){if(mode!=='play')return false;TAP96.id=e.pointerId;TAP96.x=e.clientX;TAP96.y=e.clientY;TAP96.t=performance.now();return true}
  if(TAP96.id!==null&&e.pointerId===TAP96.id){if(type==='move')return true;TAP96.id=null;
   if(type==='up'&&!(typeof ZOOM!=='undefined'&&ZOOM.on)&&Math.hypot(e.clientX-TAP96.x,e.clientY-TAP96.y)<16*Math.max(1,UIS)&&performance.now()-TAP96.t<650)try{tap96(e)}catch(x){console.error('96차 터치',x)}
   return true}
  if(bmode&&e.pointerId===TCH.id&&TCH.kind==='bld'&&type!=='move'){TCH.id=null;TCH.kind=null;   /* ③ 떼도 설치하지 않고 그 자리에 미리보기를 둬요 */
   if(type==='cancel'){BPIN.on=0;return true}
   if(bmode==='demo'){BLD96.demo=demo96Pick(BPIN.x,BPIN.z);if(!BLD96.demo){BPIN.on=0;toast('누른 곳에 철거할 내 건물이 없어요')}}
   if(performance.now()-BLD96.hintT>9000){BLD96.hintT=performance.now();toast(bmode==='demo'?'🔨 오른쪽 조이스틱(망치)을 누르면 철거해요':'🔨 오른쪽 조이스틱(망치)을 누르면 여기에 설치해요')}
   return true}
  return _th.apply(this,arguments)}}
/* 배 창: 타기 · 기름 넣기 */
const BOAT96={s:null};
function boat96Html(){const s=BOAT96.s;if(!s||!structs.includes(s))return'<div class="row"><div class="tx">배가 없어요</div></div>';
 const mb=s.t==='mboat',on=typeof RIDE!=='undefined'&&RIDE.on&&RIDE.s===s,f=s.fuel||0,inv=invN('fuel');
 const fuelRow=mb?`<div class="row">${invIcon('fuel')}<div class="tx">⛽ 기름 ${f>0?(typeof mb92Fmt==='function'?mb92Fmt(f):Math.ceil(f/60)+'분')+' 남음':'없음'}<small>기름 1통 = 10분 · 가방에 ${inv}통</small></div><button class="btn" data-a="b96f" ${inv>0?'':'disabled'}>⛽ 기름 넣기</button></div>`:'';
 return `<div class="row"><div class="tx" style="font-size:16px">${mb?'🚤 모터보트':'🛶 카약'}<small>${on?'타고 있어요':'바로 옆에 있어요'}</small></div><button class="btn" data-a="${on?'b96x':'b96r'}">${on?'⬇ 내리기':(mb?'🚤':'🛶')+' 타기'}</button></div>`+fuelRow}
function boat96Act(a){const s=BOAT96.s;if(!s)return;
 if(a==='b96r'){closePanel();if(dist(P.x,P.z,s.x,s.z)>5.5){toast('배에 더 가까이 가요');return}b81Board(s);return}
 if(a==='b96x'){closePanel();b81Off();return}
 if(a==='b96f'){mb92Fill(s);hudDirty=true;renderPanel()}}

/* ================= ② 창 맞추기 · 자판기 ================= */
{const _l=layoutPanel;layoutPanel=function(){_l.apply(this,arguments);if(!panel)return;const el=$('panel'),m=Math.round(Math.max(14,VH*.04));
  if(!el.classList.contains('side')){let h=parseFloat(el.style.height)||el.offsetHeight||300,top=parseFloat(el.style.top);if(!(top>=0))top=m;
   h=Math.min(h,VH-2*m);top=clamp(top,m,Math.max(m,VH-h-m));Object.assign(el.style,{height:Math.round(h)+'px',top:Math.round(top)+'px'})}
  else if(VW>VH){Object.assign(el.style,{height:Math.round(VH-2*m)+'px',top:m+'px'})}
  try{const vv=window.visualViewport,r=el.getBoundingClientRect(),vt=(vv?vv.offsetTop:0)+6,vb=(vv?vv.offsetTop+vv.height:innerHeight)-6;   /* 실제로 보이는 곳 밖이면 줄여서 안으로 */
   if(r.top<vt||r.bottom>vb){const k=UIS||1,h=Math.max(200,(vb-vt)/k-8),cur=parseFloat(el.style.height)||r.height/k;const nh=Math.min(cur,h);el.style.height=Math.round(nh)+'px';
    const r2=el.getBoundingClientRect();if(r2.top<vt)el.style.top=Math.round((parseFloat(el.style.top)||0)+(vt-r2.top)/k)+'px';else if(r2.bottom>vb)el.style.top=Math.round((parseFloat(el.style.top)||0)-(r2.bottom-vb)/k)+'px'}}catch(x){}}}
if(window.visualViewport)visualViewport.addEventListener('scroll',()=>{try{if(panel)layoutPanel()}catch(e){}});
const fp96=id=>{const it=ITEMS[id];if(!it)return true;return it.ty==='fish'||it.ty==='plant'||/^c?f_/.test(id)||/^(gr_|ss_)/.test(id)||PLANTS.some(q=>q.id===id)};   /* 물고기·식물 종류 */
vendItems=function(pi,now){const hr=Math.floor((now||Date.now())/VEND.per),pool=vendPool().filter(id=>!fp96(id)),out=[];let k=0;
 while(out.length<Math.min(VEND.n,pool.length)&&k<400){const id=pool[Math.floor(hash(hr,pi*131+k++,77)*pool.length)];if(!out.includes(id))out.push(id)}return out};
if(typeof blue94Items==='function')blue94Items=function(k){const pool=Object.keys(ITEMS).filter(id=>{const it=ITEMS[id];return it&&id!=='coin'&&!it.old&&(it.p||0)>0&&!it.hide94&&!fp96(id)}).sort(),hr=Math.floor(Date.now()/3600000),out=[];
 for(let i=0;out.length<BLUE94.n&&i<60;i++){const id=pool[Math.floor(hash(hr*7+i,BLUE94.shop[k]||0,940)*pool.length)];if(!out.includes(id))out.push(id)}return out};

/* ================= ③ 건설: 망치로만 · 8방향 · 딱 붙이기 ================= */
const BLD96={k:0,hintT:0,demo:null,guard:0};
grid95=0;if(typeof DC!=='undefined')DC.snap=.9;
const rot96Home=()=>bmode&&(isZoneT(bmode)||isHouseT(bmode));
placementAngle=function(){let k=BLD96.k;if(rot96Home())k=clamp(k,-1,1);return k*Math.PI/4};
rotNext=function(){BLD96.k=BLD96.k>=4?-3:BLD96.k+1;if(rot96Home()&&BLD96.k>1)BLD96.k=-1;if(typeof buildUI==='function')buildUI()};
function rot96Prev(){BLD96.k=BLD96.k<=-3?4:BLD96.k-1;if(rot96Home()&&BLD96.k<-1)BLD96.k=1;buildUI()}
{const _sb=setBuild;setBuild=function(m){if(!bmode&&m){BLD96.k=0;BLD96.demo=null}if(!m){BLD96.demo=null}const r=_sb.apply(this,arguments);if(!m)BPIN.on=0;return r}}
{const _bu=buildUI;buildUI=function(){_bu.apply(this,arguments);const b=$('bbar');if(!bmode||!b)return;
  b.querySelectorAll('[data-b="grid95"],[data-b="left"],[data-build-angle],output,[data-b="rot"]').forEach(x=>x.remove());
  const deg=Math.round(placementAngle()*180/Math.PI),x=b.querySelector('[data-b="x"]');
  const h=bmode==='demo'?'':`<button class="btn g" data-r96="l" aria-label="왼쪽으로 돌리기">⟲</button><span style="min-width:44px;text-align:center;font-weight:800">${deg===0?'정면':(deg>0?'+':'')+deg+'°'}</span><button class="btn g" data-r96="r" aria-label="오른쪽으로 돌리기">⟳</button>`;
  if(x)x.insertAdjacentHTML('beforebegin',h);const sp=b.querySelector('span');if(sp&&bmode==='demo')sp.textContent='철거할 내 물건을 누르고 🔨(오른쪽 조이스틱)';}}
$('bbar').addEventListener('click',e=>{const t=e.target.closest('[data-r96]');if(!t)return;e.stopPropagation();e.preventDefault();if(t.dataset.r96==='l')rot96Prev();else rotNext();sfx(500,.04)},true);
function demo96Pick(x,z){let b=null,bd=2.8;for(const s of structs){if(!canDemo(s)||!!s.in!==!!INT.on)continue;if(s.in&&typeof curHK==='function'&&s.hk!==curHK())continue;const q=sdef(s),d=dist(x,z,s.x,s.z)-Math.max(q.bx,q.bz)*.6;if(d<bd){bd=d;b=s}}return b}
{const _pb=placeBuild;placeBuild=function(){if(bmode==='demo'&&BPIN.on&&!BLD96.guard){BLD96.guard=1;try{const s=BLD96.demo&&structs.includes(BLD96.demo)?BLD96.demo:null;
   if(s){const px=P.x,pz=P.z;if(dist(P.x,P.z,s.x,s.z)>16){toast('너무 멀어요. 조금 더 가까이 가요');return}P.x=s.x;P.z=s.z;try{_pb.apply(this,arguments)}finally{P.x=px;P.z=pz}BLD96.demo=null;BPIN.on=0;return}
   demoAt(BPIN.x,BPIN.z);BPIN.on=0;return}finally{BLD96.guard=0}}
  const r=_pb.apply(this,arguments);return r}}
/* 누른 자리가 너무 멀어지면 다시 앞에 들고 다녀요 */
{const _up=updPlayer;updPlayer=function(dt){_up.apply(this,arguments);if(bmode&&BPIN.on&&TCH.kind!=='bld'&&dist(P.x,P.z,BPIN.x,BPIN.z)>14){BPIN.on=0;BLD96.demo=null}}}
{const _df=drawFx;drawFx=function(dt){_df.apply(this,arguments);try{if(mode!=='play')return;const c=fctx,k=Math.max(.8,UIS*1.25);
  if(bmode==='demo'&&BLD96.demo&&structs.includes(BLD96.demo)){const s=BLD96.demo,p=scr(s.x,(s.m?s.m.position.y:groundY(s.x,s.z))+1.8,s.z);if(p[2])uiPill(c,'🔨 '+(BUILDS[s.t]?BUILDS[s.t].n:'철거'),p[0],p[1],12*k,UIC.red,'#fff')}
  hp96Draw(c,k);att96Laser()}catch(e){}}}

/* ================= ④ 고급 작업대 부착물 ================= */
ITEMS.att_stone={n:'강화원석',ic:'r96_stone',ty:'res',p:20000,nov:1,rare:1,d:'고급 작업대 부착물 칸에서 총에 먼저 달면 그 총에 모든 부착물을 하나씩 다 달 수 있어요'};
if(typeof restrictedSupplyIds!=='undefined')restrictedSupplyIds.add('att_stone');
const ATT96={att_laser:{n:'레이저',fx:'조준하는 곳에 빨간 줄'},att_grip:{n:'손잡이',fx:'탄퍼짐 절반'},att_supp:{n:'소음기',fx:'소리 작게 · 쏘는 간격 0.8배'},att_scope:{n:'조준경',fx:'사거리 1.2배'}};
for(const k in ATT96)if(ITEMS[k])ITEMS[k].d=`총에 다는 ${ATT96[k].n}: ${ATT96[k].fx}. 고급 작업대 [🔧 부착물]에서 달아요 (총마다 하나)`;
const G96={g:null,a:null};
const att96Guns=()=>Object.keys(ITEMS).filter(id=>ITEMS[id].ty==='gun'&&WEAP[id]&&WEAP[id].ammo&&invN(id)>0);
const att96Of=g=>{if(!S.att96)S.att96={};return S.att96[g]||(S.att96[g]={st:0,a:[]})};
const att96Has=(g,a)=>!!(g&&S.att96&&S.att96[g]&&S.att96[g].a.includes(a));
function att96Why(g,a){const o=att96Of(g);if(a==='att_stone')return o.st?'이미 강화원석을 달았어요':o.a.length>1?'':'';if(o.a.includes(a))return'이미 달려 있어요';if(!o.st&&o.a.length>=1)return'총마다 부착물은 하나만 — 강화원석을 먼저 달면 전부 달 수 있어요';return''}
function att96Html(){const guns=att96Guns();if(G96.g&&!guns.includes(G96.g))G96.g=null;if(G96.a&&invN(G96.a)<1)G96.a=null;
 const sl=(id,ph,sel)=>`<div style="width:78px;height:78px;border-radius:16px;background:var(--pn2);border:3px solid ${sel?'var(--grn)':'var(--pn3)'};display:flex;align-items:center;justify-content:center;flex:none">${id&&ICON[id]?`<img src="${ICON[id]}" style="width:62px;height:62px">`:`<span style="font-size:12px;color:var(--mut);text-align:center;padding:4px">${ph}</span>`}</div>`;
 const o=G96.g?att96Of(G96.g):null,why=G96.g&&G96.a?att96Why(G96.g,G96.a):'총과 부착물을 골라요';
 const chips=o?(o.st?[`<button class="btn g" data-a="a96d" data-k="att_stone" style="min-height:34px;padding:4px 10px">💎 강화원석 ✕</button>`]:[]).concat(o.a.map(a=>`<button class="btn g" data-a="a96d" data-k="${a}" style="min-height:34px;padding:4px 10px">${ITEMS[a].n} ✕</button>`)).join(' '):'';
 const top=`<div style="display:flex;align-items:center;gap:10px;margin:4px 2px 8px">${sl(G96.g,'🔫 총 칸',!!G96.g)}<span style="font-size:22px">＋</span>${sl(G96.a,'🔩 부착물 칸',!!G96.a)}
  <div style="flex:1;min-width:0"><button class="btn" data-a="a96a" ${G96.g&&G96.a&&!att96Why(G96.g,G96.a)?'':'disabled'}>🔧 붙이기</button><div style="font-size:11.5px;color:var(--mut);margin-top:4px">${G96.g&&G96.a&&!why?ITEMS[G96.a].n+' → '+ITEMS[G96.g].n:why}</div></div></div>`;
 const on=G96.g?`<div class="sec">${ITEMS[G96.g].n}에 달린 것 ${o.st?'· 💎 강화(전부 하나씩)':'· 하나만'}</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin:2px 2px 8px">${chips||'<span style="font-size:12px;color:var(--mut)">아직 없어요</span>'}</div><div style="font-size:11px;color:var(--mut);margin:-4px 4px 8px">달린 것을 누르면 떼어서 가방으로 돌아와요</div>`:'';
 const cell=(id,a,sel)=>`<button data-a="${a}" data-k="${id}" style="position:relative;width:62px;height:62px;border-radius:14px;background:var(--pn2);border:3px solid ${sel?'var(--grn)':'var(--pn3)'};padding:0">${ICON[id]?`<img src="${ICON[id]}" style="width:50px;height:50px">`:ITEMS[id].n}<b style="position:absolute;right:4px;bottom:1px;font-size:11px">${invN(id)}</b></button>`;
 const gl=guns.length?guns.map(id=>cell(id,'a96g',G96.g===id)).join(''):'<span style="font-size:12px;color:var(--mut)">가방에 총이 없어요</span>';
 const al=[...Object.keys(ATT96),'att_stone'].filter(id=>ITEMS[id]&&invN(id)>0);
 return top+on+`<div class="sec">가방의 총</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin:2px">${gl}</div><div class="sec">가방의 부착물</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin:2px">${al.length?al.map(id=>cell(id,'a96p',G96.a===id)).join(''):'<span style="font-size:12px;color:var(--mut)">부착물이 없어요</span>'}</div>`+
  `<div style="font-size:11px;color:var(--mut);margin:8px 4px">${Object.keys(ATT96).map(k=>ITEMS[k]?ITEMS[k].n+': '+ATT96[k].fx:'').filter(Boolean).join(' · ')}</div>`}
function att96Act(a,k){
 if(a==='a96g'){G96.g=G96.g===k?null:k;sfx(560,.03)}
 else if(a==='a96p'){G96.a=G96.a===k?null:k;sfx(560,.03)}
 else if(a==='a96a'){const g=G96.g,p=G96.a;if(!g||!p)return;const w=att96Why(g,p);if(w){toast(w);return}if(!take(p,1))return;const o=att96Of(g);if(p==='att_stone')o.st=1;else o.a.push(p);
  G96.a=null;sfx(420,.08,'square',.04);sfx(760,.06,'sine',.04,.08);toast(`🔧 ${ITEMS[g].n}에 ${ITEMS[p].n}을(를) 달았어요`)}
 else if(a==='a96d'){const g=G96.g;if(!g)return;const o=att96Of(g);if(k==='att_stone'){if(o.a.length>1){toast('강화원석을 떼려면 부착물을 하나만 남겨요');return}}
  if(typeof bagHas==='function'&&!bagHas(k)){toast('가방이 꽉 찼어요');return}
  if(k==='att_stone')o.st=0;else o.a=o.a.filter(x=>x!==k);give(k,1);sfx(380,.06);toast(`${ITEMS[k].n}을(를) 떼어 가방에 넣었어요`)}
 hudDirty=true;if(typeof save==='function')save();renderPanel()}
/* 효과: 쏠 때 잠깐 숫자를 바꿔요 */
{const _at=attack;attack=function(){const id=curId(),w=WEAP[id];const A=w&&w.ammo&&S&&S.att96&&S.att96[id]?S.att96[id].a:null;if(!A||!A.length)return _at.apply(this,arguments);
  const sv={};const set=(k,f)=>{if(w[k]!=null){sv[k]=w[k];w[k]=f(w[k])}};
  if(A.includes('att_grip')){set('sp0',v=>v*.5);set('sp1',v=>v*.5);set('spread',v=>v*.5)}
  if(A.includes('att_supp')){set('cd',v=>v*.8);set('bp',v=>v*.8);R96.quiet=1}
  if(A.includes('att_scope'))set('range',v=>v*1.2);
  try{return _at.apply(this,arguments)}finally{for(const k in sv)w[k]=sv[k];R96.quiet=0}}}
{const _ss=shotSfx;shotSfx=function(k){if(R96.quiet){sfx(180,.05,'sine',.025);sfx(90,.04,'triangle',.02);return}return _ss.apply(this,arguments)}}
{const _sf=sfx;sfx=function(f,d,t,v){if(R96.quiet&&f>600&&(d||0)<.2)return;return _sf.apply(this,arguments)}}
/* 레이저: 조준하는 동안 앞으로 빨간 줄 */
let LZ96=null;
function att96Laser(){const id=curId(),on=mode==='play'&&!INT.on&&!P.dead&&att96Has(id,'att_laser')&&((RJ.id!==null&&RJ.aim&&RJ.md==='aim')||inp.aiming);
 if(!LZ96){if(!on)return;const g=new THREE.BoxGeometry(.035,.035,1);g.translate(0,0,.5);LZ96=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.85,depthWrite:false,fog:false}));
  const d=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xff5a4a,transparent:true,opacity:.9,depthWrite:false,fog:false}));LZ96.add(d);LZ96.userData.dot=d;LZ96.renderOrder=6;scene.add(LZ96)}
 LZ96.visible=on;if(!on)return;const w=WEAP[id]||{},a=P.rot,dx=Math.sin(a),dz=Math.cos(a),y=groundY(P.x,P.z)+1.15,ox=P.x+dx*.55,oz=P.z+dz*.55;let L=(w.range||16)*(att96Has(id,'att_scope')?1.2:1);
 try{if(typeof r95Block==='function'){const B=r95Block(ox,oz,dx,dz,L);if(B&&B.t>0)L=Math.min(L,B.t)}}catch(e){}
 for(const e of enemies){if(e.dead)continue;const ex=e.x-ox,ez=e.z-oz,t=ex*dx+ez*dz;if(t<0||t>L)continue;if(Math.abs(ex*dz-ez*dx)<(e.hw||.6))L=t}
 LZ96.position.set(ox,y,oz);LZ96.rotation.set(0,a,0);LZ96.scale.set(1,1,L);const d=LZ96.userData.dot;d.position.set(0,0,1);d.scale.set(1,1,1/L);LZ96.material.opacity=.55+.3*Math.sin(performance.now()/90)}
{const _rp=renderPanel;renderPanel=function(){
  if(panel==='att96'){const t=$('ptabs');if(t)t.innerHTML='<div class="tab" data-t96="bench">🛠 제작</div><div class="tab on">🔧 부착물</div>';const b=$('pbody');b.innerHTML=att96Html();
   b.querySelectorAll('[data-a^=a96]').forEach(x=>x.onclick=()=>att96Act(x.dataset.a,x.dataset.k));if(t){const q=t.querySelector('[data-t96]');if(q)q.onclick=()=>openPanel('bench')}return}
  if(panel==='boat96'){const t=$('ptabs');if(t)t.innerHTML='<div class="tab on">배</div>';const b=$('pbody');b.innerHTML=boat96Html();b.querySelectorAll('[data-a^=b96]').forEach(x=>x.onclick=()=>boat96Act(x.dataset.a));return}
  if(panel==='paint96'){const t=$('ptabs');if(t)t.innerHTML='<div class="tab on">🎨 도색 작업대</div>';const b=$('pbody');b.innerHTML=pt96Html();b.querySelectorAll('[data-a^=p96]').forEach(x=>x.onclick=()=>pt96Act(x.dataset.a,x.dataset.k,x.dataset.c));return}
  if(panel==='smelt95'){const t=$('ptabs');if(t)t.innerHTML='<div class="tab on">🔥 제련기</div>';const b=$('pbody');b.innerHTML=sm96Html();b.querySelectorAll('[data-a^=s96]').forEach(x=>x.onclick=()=>sm96Act(x.dataset.a,x.dataset.k,x.dataset.n));return}
  const r=_rp.apply(this,arguments);
  if(panel==='bench'&&CG.adv){const t=$('ptabs');if(t&&!t.querySelector('[data-t96]')){t.insertAdjacentHTML('beforeend','<div class="tab" data-t96="att">🔧 부착물</div>');t.querySelector('[data-t96]').onclick=()=>{G96.g=G96.g||null;openPanel('att96')}}}
  return r}}

/* ================= ⑤ 부적 없앰 · 거대 동굴게 ================= */
if(ITEMS.charm){delete ITEMS.charm;REMOVED.n.charm='부적'}
if(typeof NPC94!=='undefined')for(const k in NPC94)NPC94[k]=NPC94[k].filter(e=>ITEMS[e[0]]);
if(typeof r94SpecialIds==='function'){const _f=r94SpecialIds;r94SpecialIds=function(){return _f.apply(this,arguments).filter(id=>ITEMS[id]||/^ammo/.test(id))}}
const HUNT96=()=>Object.keys(ENEMY).filter(k=>k!=='m86_crab');
if(typeof huntDexHtml==='function')huntDexHtml=function(){if(!S.hdex)S.hdex={};if(typeof m86Portraits==='function')m86Portraits();const L=HUNT96(),n=L.filter(k=>S.hdex[k]).length;
 return `<div class="sec">사냥 도감 ${n} / ${L.length}</div>`+dexGrid(L.map(k=>{const c=S.hdex[k],im=typeof M86!=='undefined'&&M86.ic?M86.ic[k]:null;
  const pic=im?`<img src="${im}" style="width:54px;height:54px;object-fit:contain;${c?'':'filter:brightness(0) opacity(.35)'}">`:`<span style="font-size:30px;line-height:58px;${c?'':'filter:grayscale(1) brightness(.4);opacity:.5'}">${(typeof HUNT_IC!=='undefined'&&HUNT_IC[k])||'❔'}</span>`;
  return dexCard(pic,c,ENEMY[k].n,c?`쓰러뜨림 ${c}`:((typeof M86_HAB!=='undefined'&&M86_HAB[k])||''))}).join(''))};
if(typeof SHOP94!=='undefined'&&SHOP94.hunt){SHOP94.hunt.n=()=>HUNT96().filter(k=>S.hdex&&S.hdex[k]).length;SHOP94.hunt.m=()=>HUNT96().length}
/* 버섯 밭: 10분마다 버섯이 자라요(버섯 셋 중 무작위 2개) */
ITEMS.kit_mushbed={n:'버섯 밭 키트',ic:'r96_mushbed',ty:'kit',b:'mushbed',p:30000,nov:1,rare:1,d:'버섯만 키우는 그늘 밭. 놓아 두면 10분마다 버섯이 자라요(버섯·독버섯·향로버섯)'};
BUILDS.mushbed={n:'버섯 밭',g:'r96_mushbed',s:1,bx:1.05,bz:1.05,pass:1,c:{wood:12},kit:'kit_mushbed',hide:1,hp:300,d:'놓아 두면 10분마다 버섯이 자라요'};
if(typeof restrictedSupplyIds!=='undefined')restrictedSupplyIds.add('kit_mushbed');
const MB96={T:600e3,pick:[['mush',.6],['mush_poison',.3],['mush_censer',.1]]};
const mb96Left=s=>Math.max(0,MB96.T-(Date.now()-(s.at||Date.now())));
{const _as=addStruct;addStruct=function(o){const s=_as.apply(this,arguments);if(s&&s.t==='mushbed'){if(!s.at)s.at=Date.now();mb96Vis(s)}return s}}
function mb96Vis(s){if(!s.m)return;const g=s.m.getObjectByName('mush96');const k=1-mb96Left(s)/MB96.T;if(g){const v=.15+.85*k;g.scale.set(v,v,v)}}
function mb96Harvest(s){if(mb96Left(s)>0){toast(`🍄 버섯이 자라는 중이에요 — ${Math.ceil(mb96Left(s)/60000)}분 남았어요`);return}
 let r=Math.random(),id='mush';for(const [k,p] of MB96.pick){r-=p;if(r<=0){id=k;break}}if(typeof bagHas==='function'&&!bagHas(id)){toast('가방이 꽉 찼어요');return}
 give(id,2);S.pdex=S.pdex||{};S.pdex[id]=(S.pdex[id]||0)+2;s.at=Date.now();mb96Vis(s);const y=groundY(s.x,s.z);puff(s.x,y+.4,s.z,0xc9a27a,6,.5);ftext(s.x,y+1.6,s.z,`+2 ${ITEMS[id].n}`,'#b8f0c0');sfx(620,.06,'sine',.04);if(typeof save==='function')save()}
{const _sl=sLabel;sLabel=function(s){if(s&&s.t==='mushbed'){if(!s.own)return null;const l=mb96Left(s);return l>0?`🍄 버섯 밭 · ${Math.ceil(l/60000)}분`:'🍄 버섯 따기'}return _sl.apply(this,arguments)}}
{const _ia=interact;interact=function(){const t=target;if(t&&t.k==='s'&&t.s){
   if(t.s.t==='mushbed'&&!(BUILDS.mushbed&&curId()==='dhammer')){if(inp.actEdge)mb96Harvest(t.s);return}
   if(t.s.t==='paintbench'){if(inp.actEdge){PT96.b=t.s;openPanel('paint96');sfx(520,.05)}return}}
  return _ia.apply(this,arguments)}}
setInterval(()=>{try{if(mode==='play')for(const s of structs)if(s.t==='mushbed')mb96Vis(s)}catch(e){}},2000);
/* 잡을 때마다: 버섯 밭 키트 · 30만 동전 · 강화원석 중 하나 */
if(typeof R94TR!=='undefined')R94TR.m86_crab=[];
if(ENEMY.m86_crab)ENEMY.m86_crab.loot=[];
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;const r=_ke.apply(this,arguments);if(!e||was||e.kind!=='m86_crab')return r;
  const pick=[['kit_mushbed',1],['coin',300000],['att_stone',1]][Math.floor(Math.random()*3)];const D=typeof R94DEAD!=='undefined'&&R94DEAD.m86_crab?R94DEAD.m86_crab[1]:2.5;
  if(typeof LOOT94!=='undefined')LOOT94.push({e,x:e.x,z:e.z,t:D,items:[pick]});else give(pick[0],pick[1]);
  setTimeout(()=>{try{toast(`🦀 거대 동굴게를 쓰러뜨렸어요! 특별한 것: ${ITEMS[pick[0]].n}${pick[0]==='coin'?' 300,000':''}`);jingle([523,659,784,1047])}catch(x){}},D*1000+200);return r}}

/* ================= ⑥ 도색 작업대 ================= */
const PT96={b:null};
const pt96Key=s=>s.t+'@'+Math.round(s.x*10)+','+Math.round(s.z*10)+(s.in?'#'+s.hk:'');
const pt96Can=s=>!!(s&&s.own&&BUILDS[s.t]&&!isZoneT(s.t)&&!isHouseT(s.t)&&!BUILDS[s.t].crop&&s.t!=='paintbench'&&s.m);
function pt96List(){const L=[];for(const s of structs){if(!pt96Can(s))continue;if(INT.on){if(s.in&&s.hk===curHK())L.push(s);continue}if(!s.in&&dist(s.x,s.z,P.x,P.z)<30)L.push(s)}return L.sort((a,b)=>dist(a.x,a.z,P.x,P.z)-dist(b.x,b.z,P.x,P.z)).slice(0,24)}
function pt96Meshes(s){const L=[];s.m.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes&&o.geometry.attributes.color&&!o.userData.glow&&o.visible!==false)L.push(o)});return L}
function pt96Apply(s,col){const ms=pt96Meshes(s);if(!ms.length)return false;
 for(const m of ms){if(!m.userData.og96)m.userData.og96=m.geometry}
 if(col==null){for(const m of ms){m.geometry=m.userData.og96}return true}
 const H=new Map();for(const m of ms){const c=m.userData.og96.attributes.color.array;for(let i=0;i<c.length;i+=3){const k=((c[i]*15)|0)*256+((c[i+1]*15)|0)*16+((c[i+2]*15)|0);H.set(k,(H.get(k)||0)+1)}}
 let bk=null,bn=0;for(const [k,n] of H)if(n>bn){bn=n;bk=k}const D=[((bk>>8)&15)/15+1/30,((bk>>4)&15)/15+1/30,(bk&15)/15+1/30],lumD=Math.max(.05,.3*D[0]+.59*D[1]+.11*D[2]);
 const C=new THREE.Color(col);if(THREE.Color.prototype.convertSRGBToLinear&&false)C.convertSRGBToLinear();
 for(const m of ms){const g0=m.userData.og96,g=g0.clone(),c=g.attributes.color.array,o=g0.attributes.color.array;
  for(let i=0;i<c.length;i+=3){const dd=Math.hypot(o[i]-D[0],o[i+1]-D[1],o[i+2]-D[2]);if(dd>.2)continue;const l=(.3*o[i]+.59*o[i+1]+.11*o[i+2])/lumD,f=clamp(l,.45,1.6),w=dd<.12?1:1-(dd-.12)/.08;
   c[i]=clamp(o[i]*(1-w)+C.r*f*w,0,1);c[i+1]=clamp(o[i+1]*(1-w)+C.g*f*w,0,1);c[i+2]=clamp(o[i+2]*(1-w)+C.b*f*w,0,1)}
  g.attributes.color.needsUpdate=true;m.geometry=g}return true}
{const _as=addStruct;addStruct=function(o){const s=_as.apply(this,arguments);try{if(s&&S&&S.pc96){const c=S.pc96[pt96Key(s)];if(c!=null)pt96Apply(s,c)}}catch(e){}return s}}
function pt96Html(){const L=pt96List(),P8=PAINTS.map(([k,n,c])=>({id:'paint_'+k,n,c}));
 const have=P8.filter(p=>invN(p.id)>0);
 const head=`<div style="font-size:12px;color:var(--mut);margin:2px 4px 8px">페인트를 하나 쓰면 물건의 가장 많은 색 부분이 그 색으로 바뀌어요 (음영은 그대로) · 가방의 페인트 ${have.length?have.map(p=>p.n+' '+invN(p.id)).join(' · '):'없음'}</div>`;
 if(!L.length)return head+`<div class="row"><div class="tx">${INT.on?'이 방':'둘레 30m'}에 칠할 내 물건이 없어요<small>장식·포탑 등을 놓으면 여기에 떠요</small></div></div>`;
 return head+L.map((s,i)=>{const cur=S.pc96&&S.pc96[pt96Key(s)];const ic=ICON[BUILDS[s.t].kit]||ICON[BUILDS[s.t].g];
  return `<div class="row" style="flex-wrap:wrap">${ic?`<img src="${ic}" style="width:40px;height:40px">`:''}<div class="tx" style="min-width:90px">${BUILDS[s.t].n}<small>${Math.round(dist(s.x,s.z,P.x,P.z))}m${cur!=null?' · 칠함':''}</small></div>
   <div style="display:flex;flex-wrap:wrap;gap:4px">${P8.map(p=>`<button data-a="p96c" data-k="${i}" data-c="${p.id}" ${invN(p.id)>0?'':'disabled'} aria-label="${p.n} 칠하기" style="width:30px;height:30px;border-radius:50%;border:3px solid ${cur===p.c?'var(--tx)':'#fff'};background:#${p.c.toString(16).padStart(6,'0')};opacity:${invN(p.id)>0?1:.3};padding:0"></button>`).join('')}
   <button class="btn g" data-a="p96r" data-k="${i}" ${cur!=null?'':'disabled'} style="min-height:30px;padding:2px 8px;font-size:12px">원래대로</button></div></div>`}).join('')}
function pt96Act(a,i,pid){const s=pt96List()[+i];if(!s)return;S.pc96=S.pc96||{};
 if(a==='p96c'){const p=PAINTS.find(q=>'paint_'+q[0]===pid);if(!p||!take(pid,1)){toast('페인트가 없어요');return}if(pt96Apply(s,p[2])){S.pc96[pt96Key(s)]=p[2];puff(s.x,(s.m?s.m.position.y:groundY(s.x,s.z))+.8,s.z,p[2],8,.6);sfx(480,.08,'sine',.04);sfx(720,.06,'sine',.03,.07);toast(`🎨 ${BUILDS[s.t].n}을(를) ${p[1]} 색으로 칠했어요`)}else{give(pid,1);toast('이건 칠할 수 없어요')}}
 else if(a==='p96r'){pt96Apply(s,null);delete S.pc96[pt96Key(s)];sfx(380,.05);toast('원래 색으로 돌렸어요')}
 hudDirty=true;if(typeof save==='function')save();renderPanel()}
{const _rs=removeStruct;removeStruct=function(s){try{if(s&&S&&S.pc96&&s.own)delete S.pc96[pt96Key(s)]}catch(e){}return _rs.apply(this,arguments)}}
if(BUILDS.paintbench)BUILDS.paintbench.d='페인트로 내 장식·포탑 등을 칠해요(가장 많은 색 부분이 그 색으로). 밖에도, 텐트·집 안에도 놓아요';

/* ================= ⑦ 구조물 체력 표시 · 회복 ================= */
const HP96={show:2.6,wait:60e3,full:180e3};
{const _hs=r95HitStruct;r95HitStruct=function(s,dmg,x,z){const h0=s&&s.hp;const r=_hs.apply(this,arguments);if(s&&structs.includes(s)&&s.hp!==h0){s.hpT96=performance.now();s.hit96=Date.now()}return r}}
const hp96Max=s=>{const b=BUILDS[s.t];return b&&b.hp<1e8?b.hp:0};
function hp96Draw(c,k){const now=performance.now();for(const s of structs){if(!s.hpT96||now-s.hpT96>HP96.show*1000)continue;const M=hp96Max(s);if(!M)continue;
  const p=scr(s.x,(s.m?s.m.position.y:groundY(s.x,s.z))+Math.min(3,1.6+(sdef(s).bz||.5)),s.z);if(!p[2])continue;const f=clamp(s.hp/M,0,1),a=Math.min(1,(HP96.show*1000-(now-s.hpT96))/500);
  c.save();c.globalAlpha=a;uiPill(c,`🧱 ${Math.max(0,Math.ceil(s.hp))} / ${M}`,p[0],p[1],11.5*k,f>.5?UIC.pn:f>.25?'#f2c14e':UIC.red,f>.5?UIC.tx:'#3b2a1d',f>.5?UIC.pn3:undefined);
  const w=64*k,h=5*k,x0=p[0]-w/2,y0=p[1]+12*k;c.fillStyle='rgba(40,28,20,.55)';c.fillRect(x0,y0,w,h);c.fillStyle=f>.5?'#5bae5f':f>.25?'#f2a33a':'#e0533f';c.fillRect(x0,y0,w*f,h);c.restore()}}
setInterval(()=>{try{if(mode!=='play')return;const now=Date.now();for(const s of structs){const M=hp96Max(s);if(!M||!(s.hp<M)||!(s.hp>0)||typeof r95Breakable==='function'&&!r95Breakable(s))continue;if(!s.hit96)s.hit96=now;if(now-s.hit96<HP96.wait)continue;s.hp=Math.min(M,s.hp+M/(HP96.full/1000));if(s.hp>=M)s.hpT96=performance.now()-HP96.show*1000+1200}}catch(e){}},1000);

/* ================= ⑧ 전력 40 · 작업대 창 전력 목록 ================= */
if(typeof PW82!=='undefined'){PW82.gen=40;if(BUILDS.gen)BUILDS.gen.d='기름을 넣으면 4시간 동안 전력 40을 만들어요(6통까지). 내 집 구역 안에 두면 전기 배선한 집에 전기가 들어가요. 밖에만 놓아요'}
function pw96Info(h){const now=Date.now(),z=zoneRect(h.x,h.z,h.r,h.t),hk=homeKey(h);
 const gens=structs.filter(g=>g.t==='gen'&&!g.in&&zoneIn(z,g.x,g.z,0)),on=gens.filter(g=>(g.fe||0)>now);
 const users=structs.filter(s=>{const d=sdef(s);return d&&d.elec&&s!==h&&(s.in?s.hk===hk:zoneIn(z,s.x,s.z,0))});return{gens,on,users,total:on.length*PW82.gen}}
if(typeof upCard==='function'){const _uc=upCard;upCard=function(){let r=_uc.apply(this,arguments);try{let s=typeof homeIn==='function'?homeIn():null;if(!s&&typeof upInfo==='function'){const I0=upInfo();s=I0&&I0.s}if(!s||!isHouseT(s.t)&&!isZoneT(s.t))return r;const I=pw96Info(s),S2=s.pwS;
   const lst=I.users.length?I.users.map(u=>`<span style="display:inline-block;margin:2px 3px;padding:2px 8px;border-radius:10px;background:${u.pw?'#dff2d8':'#f4ddd6'};font-size:11.5px">${u.pw?'⚡':'⛔'} ${BUILDS[u.t]?BUILDS[u.t].n:u.t} ${sdef(u).elec}</span>`).join(''):'<span style="font-size:11.5px;color:var(--mut)">전기를 쓰는 것이 없어요</span>';
   const gl=I.gens.length?I.gens.map((g,i)=>{const l=Math.max(0,(g.fe||0)-Date.now());return `<span style="display:inline-block;margin:2px 3px;padding:2px 8px;border-radius:10px;background:${l>0?'#fff1c9':'#ece6dc'};font-size:11.5px">🔌 발전기 ${i+1} · ${l>0?Math.floor(l/3600e3)+'시간 '+Math.floor(l%3600e3/60e3)+'분':'기름 없음'}</span>`}).join(''):'';
   r+=`<div class="upr" style="display:block"><div class="upl"><b>🔌 내 구역 발전기</b><span>${I.on.length} / ${I.gens.length}대 가동 · 총 전력 ${I.total}</span></div>
    <small>발전기 하나 = 전력 ${PW82.gen}${s.el>=1&&S2?` · 집이 받는 전력 ${S2.sup} (최대 ${S2.cap}) · 쓰는 중 ${S2.use}`:' · 전기 배선을 하면 집에 들어와요'}</small><div style="margin-top:4px">${gl}</div>
    <div class="upl" style="margin-top:6px"><b>⚡ 전기를 쓰는 것</b><span>${I.users.filter(u=>u.pw).length} / ${I.users.length}개 켜짐</span></div><div>${lst}</div></div>`}catch(e){}return r}}

/* ================= ⑨ 제련기 = 화로 칸 셋 ================= */
SM95.cap=20;
function sm96Mig(st){if(Array.isArray(st.q)){if(st.q.length&&!st.in){const id=st.q[0];st.in={id,n:st.q.filter(x=>x===id).length};const rest=st.q.filter(x=>x!==id);for(const k of rest)give(k,1)}delete st.q}if(!st.out)st.out={};if(st.fu==null)st.fu=0}
function sm96Burn(st){if(st.fu>=1)return true;if(st.fs&&st.fs.n>0&&SM95.fuel[st.fs.id]){st.fs.n--;st.fu+=SM95.fuel[st.fs.id];if(st.fs.n<=0)st.fs=null;return true}return false}
sm95St=function(s){if(!S.sm95)S.sm95={};const k=sm95Key(s);const st=S.sm95[k]||(S.sm95[k]={fu:0,in:null,fs:null,t0:0,out:{}});sm96Mig(st);return st};
sm95Run=function(st,now){sm96Mig(st);let ch=0;for(let g=0;g<200;g++){if(!st.in||!(st.in.n>0)){st.in=null;st.t0=0;break}
  if(!st.t0){if(!sm96Burn(st))break;st.fu--;st.t0=now;ch=1;continue}
  if(now<st.t0+SM95.T)break;const bar=SM95.ore[st.in.id];st.in.n--;st.out[bar]=(st.out[bar]||0)+SM95.n;const end=st.t0+SM95.T;st.t0=0;ch=1;if(st.in.n<=0)st.in=null;
  if(st.in&&sm96Burn(st)){st.fu--;st.t0=end}}return ch};
function sm96Html(){const s=SM95.cur,st=sm95St(s),now=Date.now();sm95Run(st,now);
 const slot=(id,n,ph,a,col)=>`<button data-a="${a}" style="position:relative;width:84px;height:84px;border-radius:16px;background:${col||'var(--pn2)'};border:3px solid var(--pn3);padding:0;flex:none">${id&&ICON[id]?`<img src="${ICON[id]}" style="width:64px;height:64px">`:`<span style="font-size:11.5px;color:var(--mut);padding:4px;display:block">${ph}</span>`}${n?`<b style="position:absolute;right:6px;bottom:3px;font-size:14px">${n}</b>`:''}</button>`;
 const pr=st.t0?clamp((now-st.t0)/SM95.T,0,1):0,outId=Object.keys(st.out).find(k=>st.out[k]>0),outN=Object.values(st.out).reduce((a,b)=>a+b,0);
 const msg=st.in?(st.t0?`🔥 녹이는 중 · ${sm95Fmt(st.t0+SM95.T-now)} 뒤 ${ITEMS[SM95.ore[st.in.id]].n} ×${SM95.n}`:'⛽ 연료를 넣으면 녹이기 시작해요'):'광석을 넣어요 (한 종류 · 20개까지)';
 const furn=`<div style="display:flex;align-items:center;gap:10px;justify-content:center;margin:4px 0 2px">
  <div style="display:flex;flex-direction:column;align-items:center;gap:6px">${slot(st.in&&st.in.id,st.in&&st.in.n,'광석 칸','s96i')}<div style="font-size:20px;line-height:1">${st.t0?'🔥':'▫'}</div>${slot(st.fs&&st.fs.id,st.fs&&st.fs.n,'연료 칸<br>석탄·기름','s96u','#f4e3c8')}</div>
  <div style="width:70px;text-align:center"><div style="height:12px;border-radius:6px;background:var(--pn3);overflow:hidden"><i style="display:block;height:100%;width:${(pr*100).toFixed(0)}%;background:#f28c38"></i></div><div style="font-size:24px">➜</div></div>
  ${slot(outId,outN,'주괴 칸','s96o','#e8f1e0')}</div>
  <div style="text-align:center;font-size:12.5px;margin:2px 0 6px">${msg}<br><small style="color:var(--mut)">남은 불 광석 ${st.fu}개분 · 석탄 1개 = 광석 ${SM95.fuel.coal}개 · 기름 1통 = ${SM95.fuel.fuel}개 · 광석 하나 5분 → 주괴 ${SM95.n}개 · 칸을 누르면 가방으로</small></div>`;
 const ores=Object.keys(SM95.ore).filter(id=>ITEMS[id]&&invN(id)>0),fuels=Object.keys(SM95.fuel).filter(id=>ITEMS[id]&&invN(id)>0);
 const row=(id,a,max)=>`<div class="row">${invIcon(id)}<div class="tx">${ITEMS[id].n} ×${invN(id)}${a==='s96a'?`<small>→ ${ITEMS[SM95.ore[id]].n} ×${SM95.n}</small>`:''}</div><button class="btn g" data-a="${a}" data-k="${id}" data-n="1" ${max>0?'':'disabled'}>1개</button><button class="btn" data-a="${a}" data-k="${id}" data-n="all" ${max>0?'':'disabled'}>전부</button></div>`;
 const oL=ores.map(id=>row(id,'s96a',st.in&&st.in.id!==id?0:SM95.cap-(st.in?st.in.n:0))).join('')||'<div style="font-size:12px;color:var(--mut);margin:2px 6px">가방에 광석이 없어요</div>';
 const fL=fuels.map(id=>row(id,'s96b',st.fs&&st.fs.id!==id?0:SM95.cap-(st.fs?st.fs.n:0))).join('')||'<div style="font-size:12px;color:var(--mut);margin:2px 6px">가방에 석탄·기름이 없어요</div>';
 return furn+`<div class="sec">넣을 광석</div>`+oL+`<div class="sec">넣을 연료</div>`+fL}
function sm96Act(a,id,n){const s=SM95.cur;if(!s)return;const st=sm95St(s);const fit=o=>typeof bagFits!=='function'||bagFits(o);
 if(a==='s96a'||a==='s96b'){const key=a==='s96a'?'in':'fs',cur=st[key];if(cur&&cur.id!==id){toast(a==='s96a'?'광석 칸에는 한 종류만 넣어요. 먼저 칸을 비워요':'연료 칸에는 한 종류만 넣어요');return}
  const k=n==='all'?Math.min(invN(id),SM95.cap-(cur?cur.n:0)):Math.min(1,SM95.cap-(cur?cur.n:0));if(k<=0){toast('20개까지 넣어요');return}take(id,k);st[key]={id,n:(cur?cur.n:0)+k};sfx(a==='s96a'?420:300,.06,a==='s96a'?'square':'sawtooth',.03)}
 else if(a==='s96i'){if(!st.in)return;const o={[st.in.id]:st.in.n};if(!fit(o)){toast('가방이 꽉 찼어요');return}if(st.t0){st.t0=0;st.fu++}give(st.in.id,st.in.n);st.in=null;sfx(380,.05)}
 else if(a==='s96u'){if(!st.fs)return;const o={[st.fs.id]:st.fs.n};if(!fit(o)){toast('가방이 꽉 찼어요');return}give(st.fs.id,st.fs.n);st.fs=null;sfx(380,.05)}
 else if(a==='s96o'){const o=Object.assign({},st.out);if(!Object.keys(o).length)return;if(!fit(o)){toast('가방이 꽉 찼어요');return}for(const k in o)if(o[k]>0)give(k,o[k]);st.out={};sfx(760,.07);toast('주괴를 꺼냈어요')}
 sm95Run(st,Date.now());hudDirty=true;if(typeof save==='function')save();renderPanel()}
/* 철거할 때 칸에 든 것도 돌려받기(95차 돌려받기 + 연료 칸·광석 칸) */
{const _rs=removeStruct;removeStruct=function(s){try{if(s&&s.t==='smelter'&&S.sm95){const st=S.sm95[sm95Key(s)];if(st){sm96Mig(st);st.q=st.in?Array(st.in.n).fill(st.in.id):[];st.in=null;if(st.fs){st.fu=(st.fu||0)+0;st.out[st.fs.id]=(st.out[st.fs.id]||0)+st.fs.n;st.fs=null}}}}catch(e){}return _rs.apply(this,arguments)}}

/* ================= ⑩ 미끼 ================= */
if(typeof BUFDEF!=='undefined'){BUFDEF.bait_s={n:'새우 미끼',ic:'🦐',sp:0,T:180,c:'#e98a5c'};BUFDEF.bait_w={n:'지렁이 미끼',ic:'🪱',sp:0,T:300,c:'#c9745a'}}
if(ITEMS.bait_shrimp)ITEMS.bait_shrimp.d='가방에서 누르면 써요: 3분 동안 입질이 20% 빨리 와요';
if(ITEMS.bait_worm)ITEMS.bait_worm.d='가방에서 누르면 써요: 5분 동안 영웅·전설 물고기가 1.5배 잘 잡혀요';
{const _bt=bagTap;bagTap=function(k){const b=k==='bait_shrimp'?'bait_s':k==='bait_worm'?'bait_w':null;if(b&&typeof bufAdd==='function'&&invN(k)>0){take(k,1);bufAdd(b);sfx(600,.05,'sine',.04);toast(`${BUFDEF[b].ic} ${ITEMS[k].n}을(를) 끼웠어요 · ${BUFDEF[b].T/60}분`);hudDirty=true;if(panel==='bag')renderPanel();return}return _bt.apply(this,arguments)}}
{const _rb=rodBite;rodBite=function(){const t=_rb.apply(this,arguments);return typeof bufHas==='function'&&bufHas('bait_s')?t*.8:t}}
{const _pf=pickFish;pickFish=function(sp){if(!(typeof bufHas==='function'&&bufHas('bait_w')))return _pf.apply(this,arguments);const Z=FISH_ZONES[sp.zone],t0=Z.t;
  Z.t=t0.map(q=>{const f=FISHD[q[0]];return f&&f.g>=2?[q[0],q[1]*1.5].concat(q.slice(2)):q});try{return _pf.apply(this,arguments)}finally{Z.t=t0}}}

/* ================= ⑪ 보따리 · 나무·바위 · 보급 상자 ================= */
{const _ad=addDrop;addDrop=function(x,z,items){const n=drops.length;_ad.apply(this,arguments);const d=drops[drops.length-1];if(drops.length>n&&d&&GEO.r96_bundle){d.m.geometry=GEO.r96_bundle;d.m.scale.setScalar(1)}}}
if(typeof THIN79!=='undefined')Object.assign(THIN79,{tree:.4,rock:.42,wTree:.14,wRock:.14});
const DROP96=[4,8];
const SV96={op:{},anim:[]};
const sv96Crate=s=>!!(s&&s.li&&typeof r93Cd==='function'&&r93Cd(s.li));
function sv96Gone(s,quiet){if(s.gone96)return;s.gone96=1;s.ox96=s.x;s.oz96=s.z;if(target&&target.s===s)target=null;
 if(panel==='box'&&typeof BOX!=='undefined'&&BOX.s===s){closePanel();toast('보급 상자가 사라졌어요')}
 if(quiet||!s.m){if(s.m)s.m.visible=false;s.x+=9000;return}
 const y=s.m.position.y;try{puff(s.x,y+.6,s.z,0xd9c9a4,10,.7)}catch(e){}sfx(320,.12,'sine',.03);SV96.anim=SV96.anim.filter(a=>a.s!==s);SV96.anim.push({s,t0:performance.now(),y,out:1});s.x+=9000}
function sv96Back(s){if(!s.gone96)return;s.gone96=0;s.x=s.ox96;s.z=s.oz96;if(s.m){const a0=SV96.anim.find(a=>a.s===s);if(a0&&a0.out){s.m.position.y=a0.y}SV96.anim=SV96.anim.filter(a=>a.s!==s);s.m.visible=true;s.m.scale.setScalar(.01);SV96.anim.push({s,t0:performance.now(),y:s.m.position.y,out:0})}try{puff(s.x,groundY(s.x,s.z)+.4,s.z,0xffffff,6,.5)}catch(e){}}
function sv96Tick(){if(mode!=='play'||!S)return;const now=Date.now();if(!S.lootT)S.lootT={};
 for(const s of structs){if(!s.li||!(s.gone96||sv96Crate(s)))continue;const li=s.li;
  if(s.gone96){if(!S.looted||!S.looted[li])sv96Back(s);continue}
  if(!S.looted||!S.looted[li])continue;const t0=S.lootT[li]||now,b=S.box&&S.box[li];
  const empty=!b||typeof boxLeft==='function'&&!boxLeft(b);if(empty||now-t0>=60e3)sv96Gone(s,now-t0>90e3)}}
setInterval(()=>{try{sv96Tick()}catch(e){console.error('96차 보급',e)}},500);
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);try{for(let i=SV96.anim.length-1;i>=0;i--){const a=SV96.anim[i],m=a.s.m;if(!m){SV96.anim.splice(i,1);continue}const k=Math.min(1,(performance.now()-a.t0)/700);
   if(a.out){const v=1-k*k;m.scale.setScalar(Math.max(.01,v));m.position.y=a.y-k*.5;if(k>=1){m.visible=false;m.position.y=a.y;m.scale.setScalar(1);SV96.anim.splice(i,1)}}
   else{const v=k<.7?k/.7*1.12:1.12-(k-.7)/.3*.12;m.scale.setScalar(Math.max(.01,v));if(k>=1){m.scale.setScalar(1);SV96.anim.splice(i,1)}}}}catch(e){}return r}}
{const _sl=sLabel;sLabel=function(s){if(s&&s.gone96)return null;return _sl.apply(this,arguments)}}

/* ================= ⑫ 작물 굽기 없앰 · 식물 넷 삭제 · 맵 식물 없앰 · 텃밭 20% ================= */
if(typeof CK91!=='undefined'){for(const id of CK91.crops)for(const p of['gr_','ss_']){const k=p+id;if(ITEMS[k]){delete ITEMS[k];if(ITEMS[id])MERGED[k]=id;else REMOVED.n[k]=k}}
 CK91.crops.length=0;CK91.ids=Object.keys(ITEMS).filter(k=>/^(gr_|ss_)/.test(k))}
const GONE96=['strawberry','chili','avocado','grape'];
for(const id of GONE96){const q=PLANTS.find(p=>p.id===id),n=q?q.n:id;
 for(const k of[id,'seed_'+id,'gr_'+id,'ss_'+id])if(ITEMS[k]){REMOVED.n[k]=ITEMS[k].n;delete ITEMS[k]}
 if(BUILDS['crop_'+id]){REMOVED.n['crop_'+id]=n+' 밭';REMOVED.c['crop_'+id]={};delete BUILDS['crop_'+id]}
 if(typeof PLD!=='undefined')delete PLD[id];const i=PLANTS.findIndex(p=>p.id===id);if(i>=0)PLANTS.splice(i,1)}
for(const k in MERGED)if(GONE96.includes(MERGED[k]))delete MERGED[k];
if(typeof FARM!=='undefined')FARM.ids=FARM.ids.filter(id=>!GONE96.includes(id));
{const keep=RECIPES.filter(r=>ITEMS[r.id]&&Object.keys(r.c||{}).every(k=>ITEMS[k]));RECIPES.length=0;RECIPES.push(...keep)}
PLANT_SITES.length=0;   /* 맵에 저절로 자라는 식물 없음(기획자가 다시 정해 줄 때까지) */
{const _dr=dropRemoved;dropRemoved=function(){const r=_dr.apply(this,arguments);try{if(S.pdex)for(const id of GONE96)delete S.pdex[id]}catch(e){}return r}}
/* 3×3 텃밭 위에 심기: 칸(1m)에 맞춰 올리고, 20% 빨리 자라요 */
const GD96={k:1.2,top:.32};
const gd96Under=(x,z,inn)=>structs.find(g=>g.t==='garden'&&!g.in===!inn&&(()=>{const c=Math.cos(g.r||0),s=Math.sin(g.r||0),dx=x-g.x,dz=z-g.z,lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<1.5&&Math.abs(lz)<1.5})());
function cropK96(s){if(!s)return 1;const now=performance.now();if(s.gkT96&&now-s.gkT96<2000)return s.gk96;s.gkT96=now;s.gk96=gd96Under(s.x,s.z,s.in)?GD96.k:1;return s.gk96}
{const _bh=bldHit;bldHit=function(b,x,z,r,s){if(b&&b.crop&&s&&s.t==='garden')return false;return _bh.apply(this,arguments)}}
{const _gp=ghostPos;ghostPos=function(){const b=BUILDS[bmode];if(!b||!b.crop)return _gp.apply(this,arguments);const ds=typeof DC!=='undefined'?DC.snap:0;if(typeof DC!=='undefined')DC.snap=0;let pr;try{pr=_gp.apply(this,arguments)}finally{if(typeof DC!=='undefined')DC.snap=ds}
  const g=gd96Under(pr.x,pr.z,pr.in);if(!g){return _gp.apply(this,arguments)}const c=Math.cos(g.r||0),sn=Math.sin(g.r||0),dx=pr.x-g.x,dz=pr.z-g.z,lx=clamp(Math.round(dx*c-dz*sn),-1,1),lz=clamp(Math.round(dx*sn+dz*c),-1,1);
  const x=g.x+lx*c+lz*sn,z=g.z-lx*sn+lz*c;const sv=[BPIN.on,BPIN.x,BPIN.z];BPIN.on=true;BPIN.x=x;BPIN.z=z;
  if(typeof DC!=='undefined')DC.snap=0;try{const p2=_gp.apply(this,arguments);if(p2.ok||/기울|비탈|평평/.test(p2.why||'')){p2.ok=p2.ok||!structs.some(o=>o!==g&&BUILDS[o.t]&&BUILDS[o.t].crop&&dist(o.x,o.z,x,z)<.6);if(p2.ok)p2.why='';p2.yo=GD96.top+(g.yo||0);p2.r=g.r||0;p2.gd96=1}return p2}finally{BPIN.on=sv[0];BPIN.x=sv[1];BPIN.z=sv[2];if(typeof DC!=='undefined')DC.snap=ds}}}
{const _sl=sLabel;sLabel=function(s){const r=_sl.apply(this,arguments);if(r&&s&&BUILDS[s.t]&&BUILDS[s.t].crop&&cropK96(s)>1&&/·/.test(r))return r+' · 텃밭 +20%';return r}}

/* ================= ⑬ 벽 분지: 테두리에서 바로 들어가기 ================= */
const SP96={open:1};

/* ================= 모양(보따리 · 버섯 밭 · 강화원석) ================= */
function r96Geo(){
 {const SK=0xd4b483,SK2=0xbf9d68,TW=0x7a5530,p=[pt(new THREE.SphereGeometry(.3,16,11),SK,[0,.24,0],0,[1,.78,1]),pt(cyl(.1,.15,.13,12),SK2,[0,.45,0]),pt(new THREE.TorusGeometry(.12,.03,6,14),TW,[0,.45,0],[Math.PI/2,0,0])];
  for(let k=0;k<5;k++){const a=k*1.26;p.push(pt(new THREE.ConeGeometry(.055,.2,6),SK,[Math.cos(a)*.07,.58,Math.sin(a)*.07],[Math.sin(a)*.5,0,-Math.cos(a)*.5]))}
  p.push(pt(box(.16,.13,.02),0xc9a46e,[.12,.25,.28],[0,.35,.1]));for(let k=0;k<4;k++)p.push(pt(box(.012,.03,.012),0x8a6a40,[.06+k*.04,.25,.295],[0,.35,0]));   /* 덧댄 천 + 바늘땀 */
  const g=mg(p);if(typeof lkSmooth==='function')lkSmooth(g,50);GEO.r96_bundle=g}
 {const W=0x8a5a36,W2=0x6e4529,SO=0x4b3426,p=[];for(const [x,z,w,d] of[[0,-.95,2.1,.18],[0,.95,2.1,.18],[-.95,0,.18,1.9],[.95,0,.18,1.9]])p.push(pt(box(w,.32,d),W,[x,.16,z]));
  p.push(pt(box(1.75,.1,1.75),SO,[0,.22,0]));for(const x of[-.95,.95])for(const z of[-.95,.95])p.push(pt(cyl(.11,.11,.4,8),W2,[x,.2,z]));
  for(let k=0;k<6;k++)p.push(pt(cyl(.07,.08,1.3,6),0x7b5b3a,[-.6+k*.24,.32,(k%2?.25:-.3)],[Math.PI/2,0,.3*(k%3-1)]));   /* 썩은 통나무(버섯이 자라는 곳) */
  GEO.r96_mushbed=mg(p);
  const q=[],C=[[0xc8452f,0xf7f0e3],[0xb98a5a,0xf0e2c8],[0x7d5cc4,0xe6d9ff]];for(let k=0;k<9;k++){const [a,b]=C[k%3],x=-.65+(k%3)*.65+((k*37)%7-3)*.04,z=-.6+((k/3)|0)*.6,h=.18+(k%4)*.05,r=.11+(k%3)*.04;
   q.push(pt(cyl(.035,.045,h,6),0xf2e8d5,[x,.28+h/2,z]),pt(new THREE.SphereGeometry(r,10,6,0,Math.PI*2,0,Math.PI/2),a,[x,.28+h,z],0,[1,.75,1]));if(k%3===0)q.push(pt(new THREE.SphereGeometry(.025,6,4),b,[x+r*.4,.28+h+r*.55,z]))}
  GEO.r96_mush96=mg(q);GEO.r96_mushbed_i=mg([GEO.r96_mushbed.clone(),GEO.r96_mush96.clone()])}
 {const p=[pt(new THREE.OctahedronGeometry(.3,0),0xff8a3d,[0,.38,0],0,[1,1.35,1]),pt(new THREE.OctahedronGeometry(.17,0),0xffd27a,[.22,.2,.08],[.4,.3,0],[1,1.4,1]),pt(new THREE.OctahedronGeometry(.14,0),0xff5f5f,[-.2,.17,-.05],[-.3,.5,.2],[1,1.3,1]),pt(cyl(.38,.44,.12,8),0x6c6873,[0,.06,0])];GEO.r96_stone=mg(p)}}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg.apply(this,arguments);try{r96Geo()}catch(e){console.error('96차 모양',e)}}}
ITEMS.kit_mushbed.ic='r96_mushbed_i';
{const _as=addStruct;addStruct=function(o){const s=_as.apply(this,arguments);if(s&&s.t==='mushbed'&&s.m&&GEO.r96_mush96&&!s.m.getObjectByName('mush96')){const m=mesh(GEO.r96_mush96);m.name='mush96';s.m.add(m);mb96Vis(s)}return s}}
