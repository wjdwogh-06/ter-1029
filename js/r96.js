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
function tap96(e){if(mode!=='play'||P.dead||busy||panel&&!sidePanel())return;
 const g=groundAt(e.clientX,e.clientY),t=g?tapThing(g[0],g[1]):null,tg=findTarget();
 let ok=tg&&(sameT(tg,t)||t&&t.k==='bag'&&tg.k==='bag');
 if(!ok&&tg){const y=tg.k==='s'?groundY(tg.x,tg.z)+.9:groundY(tg.x,tg.z)+.8,p=scr(tg.x,y,tg.z);if(p[2]&&Math.hypot(p[0]-e.clientX,p[1]-e.clientY)<70*UIS)ok=true}
 if(ok){target=tg;P.rot=Math.atan2(tg.x-P.x,tg.z-P.z)||P.rot;if(tg.k==='o'||tg.k==='pl')interact();else{inp.actEdge=true;interact();inp.actEdge=false}return}
 if(t)farHint(t)}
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
/* ================= ② 창 맞추기 · 자판기 ================= */
{const _l=layoutPanel;layoutPanel=function(){_l.apply(this,arguments);if(!panel)return;const el=$('panel'),m=Math.round(Math.max(14,VH*.04));
  if(!el.classList.contains('side')){let h=parseFloat(el.style.height)||el.offsetHeight||300,top=parseFloat(el.style.top);if(!(top>=0))top=m;
   h=Math.min(h,VH-2*m);top=clamp(top,m,Math.max(m,VH-h-m));Object.assign(el.style,{height:Math.round(h)+'px',top:Math.round(top)+'px'})}
  else if(VW>VH){Object.assign(el.style,{height:Math.round(VH-2*m)+'px',top:m+'px'})}
  try{const vv=window.visualViewport,r=el.getBoundingClientRect(),vt=(vv?vv.offsetTop:0)+6,vb=(vv?vv.offsetTop+vv.height:innerHeight)-6;   /* 실제로 보이는 곳 밖이면 줄여서 안으로 */
   if(r.top<vt||r.bottom>vb){const k=UIS||1,h=Math.max(200,(vb-vt)/k-8),cur=parseFloat(el.style.height)||r.height/k;const nh=Math.min(cur,h);el.style.height=Math.round(nh)+'px';
    const r2=el.getBoundingClientRect();if(r2.top<vt)el.style.top=Math.round((parseFloat(el.style.top)||0)+(vt-r2.top)/k)+'px';else if(r2.bottom>vb)el.style.top=Math.round((parseFloat(el.style.top)||0)-(r2.bottom-vb)/k)+'px'}}catch(x){}}}
if(window.visualViewport)visualViewport.addEventListener('scroll',()=>{try{if(panel)layoutPanel()}catch(e){}});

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
  hp96Draw(c,k)}catch(e){}}}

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
